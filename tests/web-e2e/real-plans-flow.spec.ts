import { test, expect } from '@playwright/test';
test('plan real respeta derechos, permite activar y conserva configuración al recargar', async ({page}, info)=>{
  await page.goto('/');
  await page.getByLabel('Usuario',{exact:true}).fill('jefe');
  await page.getByLabel('Contraseña',{exact:true}).fill('Prueba-Web-Bocha-2026!');
  await page.getByRole('button',{name:'Ingresar',exact:true}).click();
  await page.getByRole('navigation',{name:'Menú de inicio'}).getByRole('button',{name:/Plan y agregados/}).click();
  const before = await page.evaluate(async()=> (await (await fetch('/api/v1/settings/features')).json()).value);
  expect(before.plan.code).toBe(info.project.name);
  const quote = page.getByRole('switch',{name:'Presupuestos',exact:true});
  if(info.project.name === 'DORADA') {
    await expect(quote).toBeEnabled(); await quote.click();
    await page.getByRole('button',{name:'Aplicar cambios',exact:true}).click();
    await page.getByRole('button',{name:'Confirmar cambios',exact:true}).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    const enabled = await page.evaluate(async()=> (await (await fetch('/api/v1/settings/features')).json()).value.enabled.QUOTATIONS);
    expect(enabled).toBe(true);
  } else {
    await expect(quote).toBeDisabled();
    const denial = await page.evaluate(async()=>{
      const session=(await (await fetch('/api/v1/auth/session')).json()).value;
      const status=(await (await fetch('/api/v1/settings/features')).json()).value;
      const response=await fetch('/api/v1/settings/features',{method:'PUT',headers:{'content-type':'application/json','x-csrf-token':session.csrfToken},body:JSON.stringify({expectedRevision:status.revision,enabled:{QUOTATIONS:true}})});
      return {status:response.status,body:await response.json()};
    });
    expect(denial.body.ok).toBe(false); expect(denial.status).toBe(403);
  }
  const location=before.features.find((f:{key:string})=>f.key==='LOCATIONS_TRANSFERS');
  expect(location.entitled).toBe(info.project.name!=='NEGRA');
  const key = info.project.name === 'NEGRA' ? 'STOCK_CONTROL' : 'LOCATIONS_TRANSFERS';
  const feature = before.features.find((f:{key:string})=>f.key===key);
  await page.getByRole('switch',{name:feature.name,exact:true}).click();
  await page.getByRole('button',{name:'Aplicar cambios',exact:true}).click();
  await page.getByRole('button',{name:'Confirmar cambios',exact:true}).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole('heading',{name:'¿Qué necesitás hacer?'})).toBeVisible();
  const after=await page.evaluate(async()=> (await (await fetch('/api/v1/settings/features')).json()).value);
  expect(after.plan.code).toBe(info.project.name);
  expect(after.enabled[key]).toBe(true);
  expect(after.enabled.STOCK_CONTROL).toBe(true);
  const menu=page.getByRole('navigation',{name:'Menú de inicio'});
  await expect(menu.getByRole('button',{name:/Stock Controlá/})).toBeVisible();
  if(info.project.name==='NEGRA') await expect(menu.getByRole('button',{name:/Ubicaciones/})).toHaveCount(0);
  else await expect(menu.getByRole('button',{name:/Ubicaciones/})).toBeVisible();
  expect(after.enabled.QUOTATIONS).toBe(info.project.name==='DORADA');
});
