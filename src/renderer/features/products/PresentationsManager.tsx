import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import type { Product } from '../../../shared/catalog';
import { parseArs, formatMoney } from '../../../domain/values';
import { Dialog } from '../../components/Dialog';
import { webValue } from '../../web-client';

type Presentation = { id:string; productId:string; name:string; barcode:string|null; factorBase:number; priceCents:number|null; active:boolean; revision:number };
type Cursor = { name:string; id:string };
type Page = {items:Presentation[]; nextCursor:Cursor|null};
export function PresentationsManager({product,onClose}:{product:Product;onClose:()=>void}) {
  const client=useQueryClient();
  const [cursors,setCursors]=useState<(Cursor|undefined)[]>([undefined]);
  const cursor=cursors.at(-1);
  const list=useQuery({queryKey:['presentations',product.id,cursor], queryFn:()=>webValue<Page>('/presentations/list','POST',{productId:product.id,...(cursor?{after:cursor}:{})})});
  const [editing,setEditing]=useState<Presentation|null>(null), [name,setName]=useState(''), [barcode,setBarcode]=useState(''), [factor,setFactor]=useState(''), [price,setPrice]=useState(''), [active,setActive]=useState(true), [busy,setBusy]=useState(false), [error,setError]=useState('');
  function clear(){setEditing(null);setName('');setBarcode('');setFactor('');setPrice('');setActive(true);setError('');}
  function edit(item:Presentation){setEditing(item);setName(item.name);setBarcode(item.barcode??'');setFactor(String(item.factorBase));setPrice(item.priceCents===null?'':(item.priceCents/100).toFixed(2).replace('.',','));setActive(item.active);setError('');}
  async function save(){setError('');setBusy(true);try {const quantity=Number(factor);if(!Number.isSafeInteger(quantity)||quantity<=0) throw new Error('Ingresá una cantidad entera mayor a cero.');const cents=price.trim()?parseArs(price):null;if(cents!==null&&cents<=0)throw new Error('El precio debe ser mayor a cero.');await webValue('/presentations/save','POST',{...(editing?{id:editing.id,expectedRevision:editing.revision}:{}),productId:product.id,name,barcode:barcode.trim()||null,factorBase:quantity,priceCents:cents,active});await client.invalidateQueries({queryKey:['presentations',product.id]});setCursors([undefined]);clear();}catch(e){setError(e instanceof Error?e.message:'No se pudo guardar.');}finally{setBusy(false);}}
  return <Dialog title={`Presentaciones · ${product.name}`} onClose={onClose} wide busy={busy}><div className="dialog-body">
    <p>La existencia se conserva en {product.saleUnit==='KG'?'gramos':'unidades'}. El factor indica cuántos {product.saleUnit==='KG'?'gramos':'unidades'} contiene cada presentación.</p>
    {list.isPending&&<p>Cargando presentaciones…</p>}{list.isError&&<p role="alert">{list.error.message}</p>}
    {list.data?.items.map(item=><article key={item.id}><strong>{item.name}</strong> · {item.factorBase} {product.saleUnit==='KG'?'g':'u.'} · {item.priceCents===null?'Precio del producto':formatMoney(item.priceCents)} · {item.active?'Activa':'Inactiva'} <button className="button secondary small" onClick={()=>edit(item)}>Editar {item.name}</button></article>)}
    {list.data?.items.length===0&&<p>Este producto no tiene presentaciones.</p>}
    <div><button className="button secondary" disabled={cursors.length===1} onClick={()=>setCursors(cursors.slice(0,-1))}>Anterior</button> <button className="button secondary" disabled={!list.data?.nextCursor} onClick={()=>{if(list.data?.nextCursor)setCursors([...cursors,list.data.nextCursor]);}}>Siguiente</button></div>
    <h3>{editing?'Editar presentación':'Nueva presentación'}</h3>
    <label className="field">Nombre<input value={name} onChange={e=>setName(e.target.value)} maxLength={100}/></label>
    <label className="field">Código de barras · opcional<input value={barcode} onChange={e=>setBarcode(e.target.value)} maxLength={64}/></label>
    <label className="field">Contenido en {product.saleUnit==='KG'?'gramos':'unidades'}<input inputMode="numeric" value={factor} onChange={e=>setFactor(e.target.value)}/></label>
    <label className="field">Precio por presentación · opcional<input inputMode="decimal" value={price} onChange={e=>setPrice(e.target.value)}/></label>
    <label><input type="checkbox" checked={active} onChange={e=>setActive(e.target.checked)}/> Activa</label>
    {error&&<p role="alert">{error}</p>}
  </div><div className="dialog-footer">{editing&&<button className="button secondary" onClick={clear}>Cancelar edición</button>}<button className="button primary" disabled={busy||!name.trim()||!factor.trim()} onClick={()=>void save()}>Guardar presentación</button></div></Dialog>;
}
