import { randomUUID } from 'node:crypto';
import {creditCustomer} from './fixtures/credit-customer';
import {localDocument,selectedQuantities} from '../../src/shared/document-assistant';
import { expect, test } from 'vitest';
import { openDatabase } from '../../src/worker/db/connection';
import { AuthService } from '../../src/worker/auth/service';
import { Application } from '../../src/worker/application';
import { FeatureService } from '../../src/worker/features/service';

test.each(['propio', 'REM', 'RDT'])('entrega parcial y cancelación concilian stock (%s)', (route) => {
 const db = openDatabase(':memory:');
 try {
  const auth = new AuthService(db);
  const grant = auth.bootstrap({name:'Dueña',username:'jefe',password:'Prueba-Perla-2026!'});
  const app = new Application(db, auth);
  const features = new FeatureService(db);
  features.change({expectedRevision:features.status().revision,enabled:{BUSINESS_UNITS:true,CUSTOMERS:true,CUSTOMER_CREDIT:true,STOCK_CONTROL:true,DELIVERY_NOTES_SALES:true,QUOTATIONS:true,CUSTOMER_ORDERS:true,STOCK_RESERVATIONS:true,PARTIAL_DELIVERIES:true}},grant.user);
  const call = (operation: Parameters<Application['dispatch']>[0], input: unknown) => app.dispatch(operation,input,grant.sessionToken);
  const product = call('products.save',{sku:'LIVE-COM',barcode:null,name:'Artículo comercial',category:null,saleUnit:'UNIT',priceCents:100,active:true,trackStock:true,minStockBase:0}) as {id:string;revision:number};
  call('stock.opening',{productId:product.id,countedBase:10,expectedRevision:0,expectedProductRevision:product.revision,reason:'Apertura de prueba',operationKey:randomUUID()});
  const customer=call('customers.save',{name:'Cliente de prueba'}) as {id:string;revision:number};
  call('customers.setCredit',{customerId:customer.id,expectedRevision:customer.revision,creditEnabled:true,creditLimitCents:100000});
  const quote = call('commercialQuotes.create',{operationKey:randomUUID(),customerId:customer.id,validUntil:'2099-12-31',lines:[{productId:product.id,quantityBase:6,unitPriceCents:100}]}) as {id:string;revision:number};
  call('commercialQuotes.accept',{id:quote.id,expectedRevision:quote.revision});
  expect(call('commercialQuotes.list',{kind:'QUOTE',status:'UNALLOCATED'})).toMatchObject({items:[{id:quote.id}]});
  expect(call('commercialQuotes.list',{kind:'QUOTE',status:'EXPIRED'})).toMatchObject({items:[]});
  const conversion={id:quote.id,operationKey:randomUUID()};
  const order=call('commercialOrders.convert',conversion) as {id:string;revision:number};
  expect(call('commercialOrders.convert',conversion)).toEqual(order);
  expect(call("commercialQuotes.list",{kind:"QUOTE",status:"UNALLOCATED"})).toMatchObject({items:[]});
  const confirmed=call('commercialOrders.confirm',{id:order.id,expectedRevision:order.revision}) as {revision:number};
  const detail=call('commercialOrders.detail',{id:order.id}) as {lines:{id:string}[]};
  const lineId=detail.lines[0]!.id;
  const primary='00000000-0000-4000-8000-000000000022';
  const locationId=route==='RDT'?randomUUID():primary;
  if(locationId!==primary) {
    db.prepare("INSERT INTO locations(id,name,code,active,is_default,revision,created_at_utc,updated_at_utc) VALUES(?,'Depósito sur','SUR',1,0,1,'now','now')").run(locationId);
    db.prepare("UPDATE location_inventory_balances SET quantity_base=4 WHERE product_id=? AND location_id=?").run(product.id,primary);
    db.prepare("INSERT INTO location_inventory_balances(location_id,product_id,quantity_base,revision) VALUES(?,?,6,1)").run(locationId,product.id);
  }
  const unitId = route==='propio'?'00000000-0000-4000-8000-000000000001':'00000000-0000-4000-8000-000000000002';
  const plan = {id:order.id,expectedRevision:confirmed.revision,sources:[{unitId,locationId,lineId,route:route==='RDT'?'RDT':'REM'}]};
  const assigned = call('commercialOrders.sources',plan) as {revision:number};
  expect(()=>call('commercialOrders.sources',plan)).toThrow();
  const reservation={lineId,locationId,quantityBase:6,operationKey:randomUUID(),expectedRevision:assigned.revision};
  const reserved=call('commercialOrders.reserve',reservation) as {orderRevision:number};
  expect(call('commercialOrders.reserve',reservation)).toEqual(reserved);
  expect(()=>features.change({expectedRevision:features.status().revision,enabled:{STOCK_RESERVATIONS:false}},grant.user)).toThrow(/reserv|pendient/i);
  const delivery={orderId:order.id,expectedRevision:reserved.orderRevision,operationKey:randomUUID(),locationId,recipient:'Cliente de prueba',items:[{lineId,quantityBase:2}]};
  expect(()=>call('commercialOrders.deliver',{...delivery,locationId:randomUUID()})).toThrow();
  expect(db.prepare('SELECT count(*) n FROM internal_notes').get()).toEqual({n:0});
  const delivered=call('commercialOrders.deliver',delivery) as {orderRevision:number;status:string};
  if(locationId!==primary){
    const balance=db.prepare("SELECT quantity_base FROM location_inventory_balances WHERE product_id=? AND location_id=?");
    expect(balance.get(product.id,primary)).toEqual({quantity_base:4});
    expect(balance.get(product.id,locationId)).toEqual({quantity_base:4});
  }
  const kinds = route==='propio' ? [] : route==='RDT'?['REM','REE','RDT']:['REM','REE'];
  expect(db.prepare('SELECT kind FROM internal_notes ORDER BY number').all()).toEqual(kinds.map(kind=>({kind})));
  expect(call('deliveryNotes.list',{kind:'PURCHASE',status:'INTERNAL'})).toMatchObject({total:kinds.length?1:0});
  expect(delivered.status).toBe('PARTIAL');
  expect(call('commercialOrders.deliver',delivery)).toEqual(delivered);
  expect(db.prepare('SELECT quantity_base FROM inventory_balances WHERE product_id=?').get(product.id)).toEqual({quantity_base:8});
  expect(db.prepare('SELECT SUM(quantity_base) n FROM stock_reservations WHERE line_id=?').get(lineId)).toEqual({n:4});
  expect(db.prepare("SELECT COUNT(*) n FROM sales WHERE document_type='SALE'").get()).toEqual({n:1});
  const pending = () => call('customerAccounts.register', {view:'pending',query:'Cliente de prueba',offset:0}) as {id:string;document:string;balance:number}[];
  const remitos = (status: string) => call('deliveryNotes.list',{kind:'SALE',status,limit:1});
  expect(remitos('TO_INVOICE')).toMatchObject({total:1});
  expect(call('commercialOrders.list',{kind:'ORDER',status:'TO_DISPATCH'})).toMatchObject({items:[{id:order.id}]});
  const [entry] = pending();
  expect(entry).toMatchObject({document:expect.stringMatching(/^REM /),balance:200});
  const saleId = entry!.id;
  db.prepare(`INSERT INTO fiscal_invoices(id,unit_id,source_id,environment,cuit,point,type,number,payload,state,actor_id)
    SELECT ?,business_unit_id,id,'produccion','20123456789',1,1,7,'{}','AUTORIZADA',? FROM sales WHERE id=?`).run(randomUUID(),grant.user.id,saleId);
  expect(pending()).toEqual([expect.objectContaining({document:'FAV 00001-00000007',id:saleId,balance:200})]);
  expect(remitos('TO_INVOICE')).toMatchObject({total:0});
  expect(remitos('INVOICED')).toMatchObject({total:1});
  const payment = {customerId:customer.id,operationKey:randomUUID(),method:'TRANSFER',businessDate:'2026-12-06',amountCents:50,allocations:[{saleId,expectedBalanceCents:200,amountCents:50}]};
  const receipt = call('customerAccounts.collect',payment);
  expect(receipt).toMatchObject({number:1,amountCents:50});
  expect(call('customerAccounts.collect',payment)).toEqual(receipt);
  expect(()=>call('customerAccounts.collect',{...payment,operationKey:randomUUID()})).toThrow();
  expect(call('customerAccounts.register',{view:'pending',query:'',offset:0,filter:'PARTIAL'})).toEqual(pending());
  expect(pending()[0]?.balance).toBe(150);
  call('customerAccounts.collect',{...payment,operationKey:randomUUID(),amountCents:150,allocations:[{saleId,expectedBalanceCents:150,amountCents:150}]});
  expect(pending()).toEqual([]);
  expect(call('customerAccounts.register',{view:'receipts',query:'REC 00000002',offset:0})).toEqual([expect.objectContaining({original:150})]);
  call('commercialOrders.cancel',{id:order.id,expectedRevision:delivered.orderRevision,reason:'Cliente cancela el remanente'});
  expect(db.prepare('SELECT COALESCE(SUM(quantity_base),0) n FROM stock_reservations WHERE line_id=?').get(lineId)).toEqual({n:0});
  expect(db.prepare('SELECT quantity_base FROM inventory_balances WHERE product_id=?').get(product.id)).toEqual({quantity_base:8});
  features.change({expectedRevision:features.status().revision,enabled:{STOCK_RESERVATIONS:false,PARTIAL_DELIVERIES:false,CUSTOMER_ORDERS:false,QUOTATIONS:false}},grant.user);
  expect(()=>call('commercialQuotes.create',{operationKey:randomUUID(),customerId:customer.id,validUntil:'2099-12-31',lines:[{productId:product.id,quantityBase:1,unitPriceCents:100}]})).toThrow(/desactivada/i);
  expect(()=>call('commercialOrders.detail',{id:order.id})).not.toThrow();
  expect(()=>features.assertOperation('commercialOrders.detail','SELLER')).toThrow(/desactivada/i);
  expect(db.pragma('foreign_key_check')).toEqual([]);
 } finally {db.close();}
});

test('dos orígenes del mismo PED recuperan la entrega pendiente después de un conflicto',()=>{
  const db=openDatabase(':memory:');
  try{
    const auth=new AuthService(db);
    const grant=auth.bootstrap({name:'Dueña',username:'jefe',password:'Prueba-Perla-2026!'});
    const app=new Application(db,auth);
    const features=new FeatureService(db);
    features.change({expectedRevision:features.status().revision,enabled:{BUSINESS_UNITS:true,CUSTOMERS:true,CUSTOMER_CREDIT:true,STOCK_CONTROL:true,DELIVERY_NOTES_SALES:true,CUSTOMER_ORDERS:true,PARTIAL_DELIVERIES:true}},grant.user);
    const call=<T>(op:string,input:unknown)=>app.dispatch(op,input,grant.sessionToken) as T;
    const lines=['A','B'].map(sku=>{
      const product=call<{id:string;revision:number}>('products.save',{sku,name:'Producto '+sku,saleUnit:'UNIT',priceCents:100,barcode:null,category:null,active:true,trackStock:true,minStockBase:0});
      call('stock.opening',{productId:product.id,countedBase:4,expectedRevision:0,expectedProductRevision:product.revision,reason:'Inicio',operationKey:randomUUID()});
      return {productId:product.id,quantityBase:2,unitPriceCents:100};
    });
    const order=call<{id:string;revision:number}>('commercialOrders.create',{customerId:creditCustomer(db),operationKey:randomUUID(),lines});
    const detail=()=>call<{lines:{id:string;productName:string;deliveredBase:number;quantityBase:number}[]}>('commercialOrders.detail',{id:order.id});
    const original=detail().lines;
    const locationId='00000000-0000-4000-8000-000000000022';
    const sources=original.map((l,i)=>({lineId:l.id,locationId,unitId:i?'00000000-0000-4000-8000-000000000002':'00000000-0000-4000-8000-000000000001',route:i?'RDT':'REM'}));
    const confirmed=call<{revision:number}>('commercialOrders.confirm',{id:order.id,expectedRevision:order.revision,sources});
    const deliveries=original.map(l=>{
      const quantity=selectedQuantities([{id:l.id,name:l.productName,unit:'UNIT',remaining:l.quantityBase}],localDocument('PED_REM','Todo el saldo')!)!;
      return {orderId:order.id,expectedRevision:confirmed.revision,operationKey:randomUUID(),locationId,recipient:'Cliente',items:[{lineId:l.id,quantityBase:Number(quantity[l.id])}]};
    });
    const [first,second]=deliveries;
    expect(()=>call('commercialOrders.deliver',{...first,items:[...first!.items,...second!.items]})).toThrow(/origen/);
    const completed=call<{orderRevision:number;status:string}>('commercialOrders.deliver',first);
    expect(completed.status).toBe('PARTIAL');
    expect(()=>call('commercialOrders.deliver',second)).toThrow(/cambió/);
    expect(call('commercialOrders.deliver',first)).toEqual(completed);
    expect(detail().lines.filter(l=>l.deliveredBase<l.quantityBase).map(l=>l.id)).toEqual([original[1]!.id]);
    const retry={...second,expectedRevision:completed.orderRevision};
    expect(call('commercialOrders.deliver',retry)).toMatchObject({status:'FULFILLED'});
    expect(call('commercialOrders.deliver',retry)).toMatchObject({status:'FULFILLED'});
    expect(db.prepare("SELECT count(*) n FROM sales WHERE document_type='SALE'").get()).toEqual({n:2});
    expect(db.prepare('SELECT count(*) n FROM delivery_notes').get()).toEqual({n:2});
    expect(db.prepare('SELECT count(*) n FROM internal_notes').get()).toEqual({n:3});
    expect(detail().lines.every(l=>l.deliveredBase===l.quantityBase)).toBe(true);
  }finally{db.close();}
});
