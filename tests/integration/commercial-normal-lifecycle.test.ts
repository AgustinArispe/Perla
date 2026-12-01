import { randomUUID } from 'node:crypto';
import { expect, test } from 'vitest';
import { openDatabase } from '../../src/worker/db/connection';
import { AuthService } from '../../src/worker/auth/service';
import { Application } from '../../src/worker/application';
import { FeatureService } from '../../src/worker/features/service';

test('activación normal: presupuesto, reserva, entrega parcial y cancelación concilian stock', () => {
 const db = openDatabase(':memory:');
 try {
  const auth = new AuthService(db);
  const grant = auth.bootstrap({name:'Dueña',username:'jefe',password:'Prueba-Perla-2026!'});
  const app = new Application(db, auth);
  const features = new FeatureService(db);
  features.change({expectedRevision:features.status().revision,enabled:{STOCK_CONTROL:true,DELIVERY_NOTES_SALES:true,QUOTATIONS:true,CUSTOMER_ORDERS:true,STOCK_RESERVATIONS:true,PARTIAL_DELIVERIES:true}},grant.user);
  const call = (operation: Parameters<Application['dispatch']>[0], input: unknown) => app.dispatch(operation,input,grant.sessionToken);
  const product = call('products.save',{sku:'LIVE-COM',barcode:null,name:'Artículo comercial',category:null,saleUnit:'UNIT',priceCents:100,active:true,trackStock:true,minStockBase:0}) as {id:string;revision:number};
  call('stock.opening',{productId:product.id,countedBase:10,expectedRevision:0,expectedProductRevision:product.revision,reason:'Apertura de prueba',operationKey:randomUUID()});
  const quote = call('commercialQuotes.create',{operationKey:randomUUID(),customerId:null,validUntil:'2099-12-31',lines:[{productId:product.id,quantityBase:6,unitPriceCents:100}]}) as {id:string;revision:number};
  call('commercialQuotes.accept',{id:quote.id,expectedRevision:quote.revision});
  const conversion={id:quote.id,operationKey:randomUUID()};
  const order=call('commercialOrders.convert',conversion) as {id:string;revision:number};
  expect(call('commercialOrders.convert',conversion)).toEqual(order);
  const confirmed=call('commercialOrders.confirm',{id:order.id,expectedRevision:order.revision}) as {revision:number};
  const detail=call('commercialOrders.detail',{id:order.id}) as {lines:{id:string}[]};
  const lineId=detail.lines[0]!.id;
  const locationId='00000000-0000-4000-8000-000000000022';
  const reservation={lineId,locationId,quantityBase:6,operationKey:randomUUID(),expectedRevision:confirmed.revision};
  const reserved=call('commercialOrders.reserve',reservation) as {orderRevision:number};
  expect(call('commercialOrders.reserve',reservation)).toEqual(reserved);
  expect(()=>features.change({expectedRevision:features.status().revision,enabled:{STOCK_RESERVATIONS:false}},grant.user)).toThrow(/reserv|pendient/i);
  const delivery={orderId:order.id,expectedRevision:reserved.orderRevision,operationKey:randomUUID(),locationId,recipient:'Cliente de prueba',items:[{lineId,quantityBase:2}],payments:[{method:'DEBIT',amountCents:200}]};
  const delivered=call('commercialOrders.deliver',delivery) as {orderRevision:number;status:string};
  expect(delivered.status).toBe('PARTIAL');
  expect(call('commercialOrders.deliver',delivery)).toEqual(delivered);
  expect(db.prepare('SELECT quantity_base FROM inventory_balances WHERE product_id=?').get(product.id)).toEqual({quantity_base:8});
  expect(db.prepare('SELECT SUM(quantity_base) n FROM stock_reservations WHERE line_id=?').get(lineId)).toEqual({n:4});
  expect(db.prepare("SELECT COUNT(*) n FROM sales WHERE document_type='SALE'").get()).toEqual({n:1});
  call('commercialOrders.cancel',{id:order.id,expectedRevision:delivered.orderRevision,reason:'Cliente cancela el remanente'});
  expect(db.prepare('SELECT COALESCE(SUM(quantity_base),0) n FROM stock_reservations WHERE line_id=?').get(lineId)).toEqual({n:0});
  expect(db.prepare('SELECT quantity_base FROM inventory_balances WHERE product_id=?').get(product.id)).toEqual({quantity_base:8});
  features.change({expectedRevision:features.status().revision,enabled:{STOCK_RESERVATIONS:false,PARTIAL_DELIVERIES:false,CUSTOMER_ORDERS:false,QUOTATIONS:false}},grant.user);
  expect(()=>call('commercialQuotes.create',{operationKey:randomUUID(),customerId:null,validUntil:'2099-12-31',lines:[{productId:product.id,quantityBase:1,unitPriceCents:100}]})).toThrow(/desactivada/i);
  expect(()=>call('commercialOrders.detail',{id:order.id})).not.toThrow();
  expect(()=>features.assertOperation('commercialOrders.detail','SELLER')).toThrow(/desactivada/i);
  expect(db.pragma('foreign_key_check')).toEqual([]);
 } finally {db.close();}
});
