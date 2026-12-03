const fs = require('fs'),
  { chromium } = require('playwright');
const fonts = [400, 600, 800]
  .map(
    (n) =>
      '@font-face{font-family:M;src:url(data:font/woff2;base64,' +
      fs
        .readFileSync('node_modules/@fontsource/manrope/files/manrope-latin-' + n + '-normal.woff2')
        .toString('base64') +
      ') format("woff2");font-weight:' +
      n +
      '}',
  )
  .join('');
const data = (f) => 'data:image/png;base64,' + fs.readFileSync(f).toString('base64');
const brand = data('src/renderer/assets/perla-brand-lockup.png');
const ui = (n) => data('docs/comercial/' + n + '-demo.png');
function logo(id, tone = 'gold') {
  const level = tone === 'black' ? ['-.12', '-.09', '-.065'] : ['.66', '.65', '.60'];
  const slope = tone === 'black' ? '1.14' : '.36';
  return `<svg class="lock" viewBox="123 296 842 926" xmlns="http://www.w3.org/2000/svg" aria-label="Logo Perla"><defs><clipPath id="area${id}"><ellipse cx="493" cy="743" rx="75" ry="74"/></clipPath><filter id="shade${id}" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0 0 1 0 0  0 0 1 0 0  0 0 1 0 0  0 0 0 1 0"/><feComponentTransfer>${['R', 'G', 'B'].map((k, i) => '<feFunc' + k + ' type="linear" slope="' + slope + '" intercept="' + level[i] + '"/>').join('')}</feComponentTransfer></filter><image id="art${id}" href="${brand}" x="0" y="0" width="1024" height="1536"/></defs><use href="#art${id}"/>${tone === 'gold' ? '' : '<g clip-path="url(#area' + id + ')"><use href="#art' + id + '" filter="url(#shade' + id + ')"/></g>'}</svg>`;
}
const mark = fs
  .readFileSync('src/renderer/assets/perla-loading-mark.svg', 'utf8')
  .replace('#152b36', '#f6f1e6')
  .replace('#f5f4f0', '#adc0bf');
const header = () =>
  '<header><div class="brand">' +
  mark +
  '<b>Perla</b></div><span>EL BOCHA &nbsp; / &nbsp; DICIEMBRE 2026</span></header>';
const footer = (n) =>
  '<footer><span>El Bocha · Plan Perla Negra</span><span>' + n + ' / 2</span></footer>';
const html = `<!DOCTYPE html><html lang="es-AR"><title>El Bocha · Presupuesto de Perla Negra</title><style>${fonts}
@page{size:A4;margin:0}*{box-sizing:border-box}body{margin:0;color:#19343d;font:400 16px M,sans-serif}section{position:relative;width:210mm;height:297mm;padding:35px 52px;break-after:page}section:last-child{break-after:auto}header,footer,.line,.total{display:flex;justify-content:space-between;align-items:center}header{padding-bottom:12px;border-bottom:1px solid #c7d4cb;margin-bottom:23px}header b{font:italic bold 29px Georgia,serif;color:#275343}header span,.ey{font:800 11px M,sans-serif;letter-spacing:1.25px}.ey{color:#765726;text-transform:uppercase}h1,h2,h3,p,figure{margin:0}h1{font-size:45px;line-height:1.07;letter-spacing:-1.9px;margin:6px 0 10px}h2{font-size:24px;line-height:1.18;letter-spacing:-.8px;margin:22px 0 11px}p{line-height:1.46}.intro{display:flex;align-items:center;justify-content:space-between;gap:25px}.intro .lock{width:82px;height:95px;flex:none}.lead{font-size:17px;max-width:590px}.shot{display:flex;justify-content:center;background:#183541;margin-top:18px;border-radius:6px;overflow:hidden}.shot img{display:block;height:312px;width:auto}figcaption{font-size:12px;color:#607074;margin-top:4px}.features{display:grid;grid-template-columns:1fr 1fr;gap:15px 27px}.features h3{font-size:17px;margin-bottom:3px}.features p,.small{font-size:15px}.note{background:#f5f2ea;padding:12px 16px;margin-top:16px;font-size:14px}.line{padding:8px 0;border-bottom:1px solid #d3d9d4}.total{background:#1d4248;color:white;padding:12px 15px;border-radius:5px;font-weight:800;margin-top:8px}.total b{font-size:24px}footer{position:absolute;bottom:23px;left:52px;right:52px;padding-top:8px;border-top:1px solid #d5dcd7;font-size:11px;color:#586967}.timetable{width:100%;border-spacing:0;color:#19343d}.timetable th,.timetable td{text-align:left;padding:11px 10px;border-bottom:1px solid #d9dfda}.timetable th{font-size:12px;background:#edf2ef}.timetable td{font-size:15px;line-height:1.35}.timetable td:last-child{text-align:right;white-space:nowrap;font-size:17px;font-weight:800}.timetable th:last-child{text-align:right}.detail{margin-top:9px;color:#48605e;font-size:14px}.after{background:#f2f4ec;border-radius:5px;padding:13px 15px;margin-top:15px}.after p{font-size:15px}.signature{margin-top:20px}.signature b{font:400 22px Georgia}.signature a{color:#275343;text-decoration:none;font-size:15px}.money{white-space:nowrap}section:nth-of-type(2) h2{margin-top:15px}section:nth-of-type(2) .signature{margin-top:13px}.timetable td{padding-top:9px;padding-bottom:9px}.ey{display:inline-block;background:#e8f0e9;border-radius:4px;padding:5px 9px;color:#275343}.total{background:#275742}.shot img{height:280px}.setup,.schedule{display:grid;gap:10px}.setup{grid-template-columns:1fr 1fr}.setup>div,.schedule article{padding:13px 15px;border-radius:7px;background:#edf3ee}.setup>div:nth-child(2),.schedule article:nth-child(2){background:#eef3f5}.setup p,.schedule p{font-size:14px;line-height:1.38;margin-top:6px}.setup small,.schedule small,.support small,.references small,.sig small{display:block;text-transform:uppercase;letter-spacing:1px;font:800 11px M,sans-serif;color:#42634f}.schedule{grid-template-columns:1fr 1fr 1.17fr}.schedule article:last-child{background:#f3efe5}.schedule strong,.support strong{font-size:26px;display:block;letter-spacing:-.8px;margin:5px 0}.schedule i,.support i{font:600 14px M,sans-serif}.support{display:grid;grid-template-columns:1fr auto;align-items:center;gap:7px 15px;background:#eaf0f2;padding:14px 18px;border-radius:7px;margin-top:19px}.support b{font-size:20px}.support p{grid-column:1/-1;font-size:14px}.references{margin-top:24px}.references>div{display:flex;align-items:center;justify-content:space-between;margin-top:9px}.references img{width:22%;height:58px;object-fit:contain}.sig{margin-top:19px;display:flex;align-items:center;justify-content:space-between}.sig b{display:block;font:22px Georgia,serif;margin-top:3px}.sig a{color:#275343;font-size:15px;text-decoration:none}.features p{text-wrap:pretty}
section{background:#fffefa;padding-top:0}header{background:#152b36;color:#fffefa;margin:0 -52px 21px;padding:11px 52px;border:0}.brand{display:flex;align-items:center;gap:6px}.brand svg{height:27px;width:27px}header .brand b{font:800 20px M,sans-serif;color:#fffefa;letter-spacing:-.8px}header span{color:#e6c68b;font-size:10px}.ey{background:none;color:#795824;padding:0;letter-spacing:1.65px}h1{font:400 47px/1.05 Georgia,serif;letter-spacing:-1.8px;color:#152b36}.lead{color:#354e5a}h2,h3{color:#152b36}.shot{background:#223c49}.setup>div,.setup>div:nth-child(2){background:#f3f0e8}.schedule article,.schedule article:nth-child(2){background:#f3f0e8}.schedule article:last-child{background:#223c49;color:#fffefa}.schedule article:last-child small{color:#e6c68b}.setup small,.schedule small,.support small,.references small,.sig small{color:#795824}.total{background:#152b36}.total b{color:#e6c68b}.support{background:#f5ecdc}.note{background:#f3f0e8}.sig a{color:#795824}.line,footer{border-color:#d7d4c8}.references img{mix-blend-mode:multiply}.intro .lock{mix-blend-mode:multiply}
</style>
<section>${header()}<div class="intro"><div><div class="ey">Presupuesto para El Bocha</div><h1>Perla Negra</h1><p class="lead">Caja y stock para un local, con acceso para hasta tres usuarios.</p></div>${logo('bocha', 'black')}</div><figure><div class="shot"><img src="${ui('caja')}"></div><figcaption>Vista de caja de Perla con productos de ejemplo.</figcaption></figure>
<h2>Qué recibe El Bocha</h2><div class="features"><div><h3>La caja lista para vender</h3><p>Instalamos Perla en la PC del almacén, probamos el lector y dejamos cargados unos 2.000 artículos con sus precios.</p></div><div><h3>Stock al día</h3><p>Cada venta descuenta la mercadería. Podés vender por unidad o por peso y ver qué productos llegaron al mínimo.</p></div><div><h3>Cierres por turno</h3><p>Revisás los cobros por medio de pago y consultás el historial. Cada venta conserva el precio al que se hizo.</p></div><div><h3>Datos y respaldos en el local</h3><p>La caja funciona sin internet. Configuramos copias de seguridad y comprobamos que los datos se puedan recuperar.</p></div></div><h2>Puesta en marcha</h2><div class="setup"><div><small>Preparación</small><p>Armamos el catálogo y configuramos la caja para el almacén.</p></div><div><small>Instalación</small><p>Probamos el lector con tus productos y practicamos una venta y un cierre de turno con tu equipo.</p></div></div><p class="note">Alcance del plan: caja de uso interno y registro de ventas. La facturación fiscal queda fuera de este presupuesto.</p>${footer(1)}</section>
<section>${header()}<span class="ey">Plan Perla Negra</span><h1>Inversión y forma de pago</h1><p class="lead">Pagás la carga de productos en dos etapas y financiás el sistema en 20 cuotas mensuales.</p>
<h2>Valor de la puesta en marcha</h2><div class="line"><span>Sistema de caja e instalación</span><b>USD 1.000</b></div><div class="line"><span>Carga inicial de unos 2.000 productos</span><b>USD 250</b></div><div class="total"><span>Total del sistema instalado con el catálogo</span><b>USD 1.250</b></div>
<h2>Forma de pago</h2><div class="schedule"><article><small>Al comenzar</small><strong>USD 125</strong><p>Primera mitad de la carga del catálogo.</p></article><article><small>Al instalar</small><strong>USD 125</strong><p>Saldo de la carga inicial de productos.</p></article><article><small>Durante 20 meses</small><strong>USD 130 <i>/ mes</i></strong><p>USD 50 del sistema + USD 80 de mantenimiento.</p></article></div><p class="detail">Financiación sin recargo. La primera cuota vence 30 días después de instalar la caja.</p>
<div class="support"><div><small>Desde el mes 21 de uso</small><b>Mantenimiento mensual</b></div><strong>USD 80 <i>/ mes</i></strong><p>Incluye revisión periódica, corrección de fallas y asistencia de uso. Las nuevas funciones se presupuestan por separado.</p></div>
<div class="references"><small>Referencias de trabajos realizados</small><div>${[
  ['materiales-tandil', 'Materiales Tandil'],
  ['aqua-sanitarios', 'Aqua Sanitarios'],
  ['gamma-distribuidora', 'Distribuidora Gamma'],
  ['fabrica-argentina-de-asfaltos', 'Fábrica Argentina de Asfaltos'],
]
  .map(([f, n]) => '<img src="' + data('assets/referencias/' + f + '.png') + '" alt="' + n + '">')
  .join('')}</div></div>
<div class="sig"><div><small>Presupuestado por</small><b>Ing. Luis Agustín Arispe</b></div><a href="https://wa.me/5492494567818">WhatsApp · 249 456 7818</a></div>${footer(2)}</section></html>`;
(async () => {
  const b = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await b.newPage();
    await page.setContent(html);
    await page.evaluate(() => document.fonts.ready);
    console.log(
      await page
        .locator('section')
        .evaluateAll((ps) =>
          ps.map(
            (s) =>
              s.querySelector('footer').getBoundingClientRect().top -
              s.querySelector('footer').previousElementSibling.getBoundingClientRect().bottom,
          ),
        ),
    );
    await page.pdf({
      path: 'output/pdf/El-Bocha-Presupuesto-Perla-Negra.pdf',
      printBackground: true,
      preferCSSPageSize: true,
    });
  } finally {
    await b.close();
  }
})();
