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
const fol = (n) =>
  '<footer><span>Perla &nbsp; / &nbsp; Gestión comercial</span><span>0' +
  (n + 1) +
  ' &nbsp;/&nbsp; 07</span></footer>';
const cap = (n, cls, caption) =>
  '<figure><div class="shot ' +
  cls +
  '"><img src="' +
  ui(n) +
  '"></div><figcaption>' +
  caption +
  '</figcaption></figure>';
const alcance = (items) =>
  '<div class="alcance">' +
  items
    .map(
      ([key, label, amount]) =>
        '<div class="dato">' +
        svg(sym(key, 1, 1, 21, '#856530'), 24)
          .replace('viewBox="0 0 594 24"', 'viewBox="0 0 24 24"')
          .replace('width:100%', 'width:24px') +
        '<div><span>' +
        label +
        '</span><strong>' +
        amount +
        '</strong></div></div>',
    )
    .join('') +
  '</div>';
const features = {
  2: [
    ['Venta ágil', 'Escaneá códigos y cobrá por unidad o por peso.'],
    ['Cierre de caja', 'Revisá los cobros de cada turno por medio de pago.'],
    ['Reposición', 'Detectá los productos que llegaron al stock mínimo.'],
  ],
  3: [
    ['Ventas a cuenta', 'Consultá remitos, facturas y saldos por cliente.'],
    ['Compras y traslados', 'Pedí al proveedor y mové stock del depósito al local.'],
    ['A tu manera', 'Elegí los módulos y accesos que usa tu equipo.'],
  ],
  4: [
    [
      'Abastecimiento en red',
      'Cada local pide stock. El depósito despacha y ambos ven qué falta recibir.',
    ],
    [
      'Rentabilidad',
      'Compará el margen y los gastos de tus locales y consultá la ganancia consolidada.',
    ],
    [
      'Diseño a medida',
      'Diseñamos con vos circuitos de cotización y pedidos multiempresa, según el alcance acordado.',
    ],
  ],
};
const extraTitle = {
  2: 'En tu mostrador',
  3: 'Lo que sumás al plan Perla Negra',
  4: 'Lo que sumás al plan Perla Blanca',
};
const plan = (n, name, tone, scope, title, body, notes, shot) =>
  `<section class="plan plan-${n}"><header class="plhead"><div>${logo(n, tone)}</div><div class="title"><div class="over">${n === 4 ? 'Nuestro plan más completo' : 'Plan para ' + scope}</div><h2>Perla ${name}</h2></div>${alcance(notes[0])}</header><h3>${title}</h3><p class="body">${body}</p>${shot}<div class="more"><h4>${extraTitle[n]}</h4><div class="featuregrid">${features[n].map(([name, detail]) => '<article><strong>' + name + '</strong><p>' + detail + '</p></article>').join('')}</div></div>${fol(n)}</section>`;
const address =
  'https://wa.me/5492494567818?text=Hola%2C%20quiero%20agendar%20una%20reuni%C3%B3n%20para%20conocer%20Perla.';
const icon = {
  team: '<circle cx="9" cy="8" r="3.5"/><path d="M2 21v-2a7 7 0 0 1 14 0v2 M16 5a3.5 3.5 0 0 1 0 7 M18 15a6 6 0 0 1 4 6"/>',
  invoice:
    '<path d="M5 3l2 1.5L9 3l2 1.5L13 3l2 1.5L18 3v18l-2-1.5-2 1.5-2-1.5-2 1.5-2-1.5L5 21Z M8 8h7 M8 12h5 M8 16h7"/>',
  doc: '<path d="M5 2h10l4 4v16H5z M14 2v5h5 M8 11h8 M8 15h6"/>',
  box: '<path d="m2 7 10-5 10 5v11l-10 5-10-5z m0 0 10 5 10-5 M12 12v11 M7 4.5l10 5"/>',
  truck:
    '<path d="M2 6h12v11H2z M14 10h4l4 4v3h-8"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>',
  cash: '<rect x="2" y="5" width="20" height="15" rx="3"/><path d="M2 10h20 M6 15h5"/>',
  store:
    '<path d="M3 10 6 4h12l3 6 M3 10c0 4 4 4 5 1 1 3 6 3 7 0 1 3 6 3 6-1 M5 13v8h14v-8 M9 21v-6h5v6"/>',
  depot: '<path d="M2 10 12 3l10 7v11H2z M6 21V11h12v10 M7 14h10 M7 17h10"/>',
};
const sym = (key, x, y, size = 25, color = '#20424e') =>
  '<g transform="translate(' +
  x +
  ' ' +
  y +
  ') scale(' +
  size / 24 +
  ')" fill="none" stroke="' +
  color +
  '" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round">' +
  icon[key] +
  '</g>';
const txt = (x, y, title, anchor = 'start', sz = 15, bold = 600, col = '#183742') =>
  '<text x="' +
  x +
  '" y="' +
  y +
  '" text-anchor="' +
  anchor +
  '" fill="' +
  col +
  '" font-size="' +
  sz +
  '" font-weight="' +
  bold +
  '">' +
  title +
  '</text>';
const svg = (inside, ht) =>
  '<svg style="width:100%;display:block;font-family:M,sans-serif" viewBox="0 0 594 ' +
  ht +
  '" xmlns="http://www.w3.org/2000/svg">' +
  inside +
  '</svg>';
const flow = svg(
  '<rect width="594" height="207" rx="15" fill="#f5f3ec"/>' +
    txt(20, 27, 'DEL PRESUPUESTO AL COBRO', 'start', 12, 800, '#735730') +
    [
      [61, 'doc', 'Cotización', '10 cajas'],
      [179, 'box', 'Pedido', 'Aceptado'],
      [297, 'truck', 'Remito', '6 entregadas'],
      [415, 'invoice', 'Factura', '6 facturadas'],
      [533, 'cash', 'Cobro', '6 pagadas'],
    ]
      .map(
        ([x, im, t, l], i) =>
          (i < 4
            ? '<path d="M' +
              (x + 29) +
              ' 76h55m-6 -4 6 4-6 4" stroke="#a78a52" stroke-width="1.6" fill="none"/>'
            : '') +
          '<circle cx="' +
          x +
          '" cy="76" r="25" fill="white" stroke="#cfcaba"/>' +
          sym(im, x - 12, 64, 24) +
          txt(x, 124, t, 'middle', 18, 800) +
          txt(x, 145, l, 'middle', 13, 400),
      )
      .join('') +
    '<path d="M20 161h554" stroke="#d3cfbf"/>' +
    txt(23, 188, 'Para el viernes quedan 4 cajas por entregar y cobrar.', 'start', 16, 600) +
    '</svg>'.replace('</svg>', ''),
  207,
);
const networkNode = (x, y, name, isDepot = false) => {
  const bg = isDepot ? '#e6cea2' : '#faf8f0';
  return (
    '<g transform="translate(' +
    x +
    ' ' +
    y +
    ')"><rect x="-67" y="-19" width="134" height="38" rx="19" fill="' +
    bg +
    '"/>' +
    sym(isDepot ? 'depot' : 'store', -55, -10, 20) +
    txt(-27, 5, name, 'start', 14, 800) +
    '</g>'
  );
};
const net = svg(
  '<rect width="594" height="248" rx="14" fill="#153440"/>' +
    '<g fill="none" stroke="#55727b" stroke-width="1.4"><path d="M297 120 94 62 M297 120 500 62 M297 120 94 175 M297 120 500 175 M297 120V30 M297 120v88"/><ellipse cx="297" cy="119" rx="204" ry="88" stroke="#bc9c65" stroke-dasharray="3 5"/></g>' +
    networkNode(297, 29, 'Depósito 1', true) +
    networkNode(297, 209, 'Depósito 2', true) +
    networkNode(92, 65, 'Local Centro') +
    networkNode(502, 65, 'Local Norte') +
    networkNode(92, 171, 'Local Sur') +
    networkNode(502, 171, 'Local Oeste') +
    '<rect x="200" y="87" width="194" height="64" rx="10" fill="#244955" stroke="#ccac75"/>' +
    txt(297, 116, 'Tu empresa', 'middle', 22, 800, '#fff9ee') +
    txt(297, 138, 'Resultados consolidados', 'middle', 13, 600, '#e7d7b8'),
  248,
);

const editions = [
  ['Negra', 'black', 'El mostrador'],
  ['Blanca', 'white', 'El comercio y su depósito'],
  ['Dorada', 'gold', 'La red de sucursales'],
];
const compareRows = [
  {
    name: 'Capacidad',
    icon: 'store',
    values: [
      ['1 local', 'Hasta 3 usuarios'],
      ['Hasta 2 locales', '1 depósito · Hasta 10 usuarios'],
      ['Red a medida', 'Locales y depósitos por contrato · Usuarios sin límite'],
    ],
  },
  {
    name: 'Ventas y facturación',
    icon: 'invoice',
    values: [
      ['Caja y cobros', 'Ventas por turno y control de stock'],
      ['Facturación', 'Cotizaciones, pedidos, remitos y cuentas corrientes'],
      ['Facturación por local', 'Todo el circuito comercial de Perla Blanca en cada sucursal'],
    ],
  },
  {
    name: 'Compras y mercadería',
    icon: 'box',
    values: [
      ['Stock del local', 'Alertas de reposición'],
      ['Local y depósito', 'Órdenes de compra y traslados'],
      ['Abastecimiento en red', 'Pedidos internos y distribución entre sucursales'],
    ],
  },
  {
    name: 'Gestión y personalización',
    icon: 'doc',
    values: [
      ['Cierre de caja', 'Cobros por turno y medio de pago'],
      ['Gestión del comercio', 'Menú y módulos configurables para el equipo'],
      [
        'Rentabilidad de la red',
        'Resultados consolidados. Cotizaciones y pedidos multiempresa a medida.',
      ],
    ],
  },
];
const compare = () =>
  `<section class="chooser"><span class="over">Guía de planes</span><h2>Compará los planes Perla.</h2><div class="parallel" role="table" aria-label="Prestaciones de los tres planes"><div class="lineup" role="row">${editions.map(([n, t, k], i) => '<div class="edition v' + i + '" role="columnheader"><div class="product">' + logo('compare' + n, t) + '</div><h3>Perla ' + n + '</h3><p>' + k + '</p></div>').join('')}</div>${compareRows.map(({ name, icon, values }) => '<div class="facet"><div class="facetname"><svg viewBox="0 0 28 28" width="20" height="20">' + sym(icon, 2, 2, 24, '#536b70') + '</svg>' + name + '</div><div class="options" role="row">' + values.map(([main, detail], i) => '<div role="cell" class="v' + i + '"><b>' + main + '</b><p>' + detail + '</p></div>').join('') + '</div></div>').join('')}</div>${fol(5)}</section>`;
const signature = fs
  .readFileSync('src/renderer/assets/perla-loading-mark.svg', 'utf8')
  .replace('#152b36', '#fcf7ec')
  .replace('#f5f4f0', '#8da9ac');
const qr = require('qrcode').create(address, { errorCorrectionLevel: 'M' }).modules;
let pixels = '';
for (let y = 0; y < qr.size; y++)
  for (let x = 0; x < qr.size; x++)
    if (qr.get(y, x)) pixels += 'M' + (x + 4) + ' ' + (y + 4) + 'h1v1h-1z';
const qrSvg =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' +
  (qr.size + 8) +
  ' ' +
  (qr.size + 8) +
  '" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="white"/><path d="' +
  pixels +
  '" fill="#122e39"/></svg>';
const html = `<!DOCTYPE html><html lang="es-AR"><title>Perla · Gestión comercial</title><style>${fonts}
@page{size:180mm 218mm;margin:0}*{box-sizing:border-box}body{margin:0;font:400 19px M,sans-serif;color:#152d39}section{background:white;position:relative;width:180mm;height:218mm;break-after:page;padding:34px 42px;overflow:hidden}section:last-child{break-after:auto}h1,h2,h3,p,figure{margin:0}.lock{display:block;width:100%;height:100%}.over{font-weight:800;letter-spacing:1.65px;font-size:12px;text-transform:uppercase;color:#7b5c2a}.plhead{border-bottom:1px solid #d6d6cb;padding-bottom:18px;display:flex;align-items:center;gap:30px;margin-bottom:25px}.plhead>div:first-child{height:150px;width:133px}.plhead .title{border-left:1px solid #d8d7cc;padding-left:28px}.title h2{font:400 47px/1.09 Georgia,serif;letter-spacing:-2.3px;margin-top:7px}h1,h3{font-weight:800;letter-spacing:-1.65px;line-height:1.08}h1{font-size:43px}h3{font-size:34px}p{line-height:1.44}.body{margin:10px 0 21px;max-width:580px}.shot{position:relative;overflow:hidden;border-radius:7px;border:1px solid #dbdcd2;background:#f4f3ef}.shot img{display:block;width:100%;position:absolute;max-width:none}.pay{height:211px}.pay img{width:125%;left:-25%;top:-106px}.stock{height:176px}.stock img{width:135%;left:-28%;top:-237px}.red{height:152px}.red img{width:151%;left:-30%;top:-152px}figcaption{font-size:12px;color:#59696b;margin-top:6px}.summary{border-top:2px solid #ae8a4e;padding-top:11px;margin-top:19px}.summary b{font-size:17px}.summary p{font-size:16px;line-height:1.43;margin-top:5px}footer{position:absolute;left:42px;right:42px;bottom:20px;border-top:1px solid #d5d7ce;display:flex;justify-content:space-between;padding-top:8px;font-size:11px;color:#617070}.introhead{display:flex;align-items:center;gap:23px;margin-bottom:19px}.introhead .lock{width:72px;height:79px}.introhead h1{max-width:455px;font-size:38px}.coverframe{padding:15px;border-radius:10px;background:linear-gradient(130deg,#173442,#42585d);margin-bottom:7px}.coverframe img{width:100%;height:319px;object-fit:cover;object-position:center top;display:block;border-radius:4px}.intro p{font-size:21px;margin-top:17px}.intro h3{margin-top:21px}.intro .strip{border-top:1px solid #c5c9bc;padding-top:13px;margin-top:17px;font-size:16px;color:#785922;font-weight:600}.closing{background:#16303b;color:#fff9ed}.closing .over{color:#e5c791}.closing header{font-size:23px;font-weight:800;display:flex;align-items:center;gap:8px}.closing header svg{width:36px;height:36px}.closing main{margin-top:58px}.closing h2{font:400 45px/1.06 Georgia,serif;letter-spacing:-1.2px;max-width:550px;margin:12px 0 16px}.closing .lede{font-size:20px;max-width:535px}.contact{margin-top:37px;border-top:1px solid #7d9093;padding-top:23px}.contact p{max-width:485px;font-size:18px}.phone{display:inline-block;font-size:32px;letter-spacing:-1px;font-weight:800;color:#fff9ed;text-decoration:none;margin:13px 0}.button{display:table;border-radius:5px;background:#e5c78e;color:#19323c;padding:11px 19px;text-decoration:none;font-size:17px;font-weight:800}.closing footer{border-color:#62787b;color:#d2d9d7}
.cover2{padding-top:22px}.coverbar{display:flex;align-items:center;gap:20px;border-bottom:1px solid #c7c7bb;padding-bottom:12px}.coverbar .lock{height:61px;width:57px}.coverbar span{font-size:14px;letter-spacing:.5px;color:#455b63}.coverlead h1{font:400 42px/1.07 Georgia,serif;letter-spacing:-1.8px;margin:16px 0 19px}.coverlead em{color:#85602c}.display{margin:0;background:#173541;padding:10px 12px 8px;border-radius:7px}.device{display:flex;align-items:center;justify-content:center}.device img{display:block;width:auto;max-width:100%;max-height:326px}.display figcaption{color:#f1eee6;text-align:center;font-size:11px;line-height:1.3;letter-spacing:.3px;margin:5px 0 0}.cover2 .opening{font-size:20px;line-height:1.42;margin-top:18px;max-width:585px}.opening2{margin:23px 0 0;padding-left:16px;border-left:3px solid #b08f53}.opening2 p{margin:0 0 3px;display:flex;gap:8px;align-items:baseline;font-size:21px;line-height:1.35;letter-spacing:-.45px}.opening2 b{font-weight:800}.opening2>div{font-size:17px;line-height:1.38;color:#445b62;margin-top:12px}.alcance{display:flex;gap:0;padding:5px 0 7px}.dato{display:flex;align-items:center;gap:9px;padding:0 23px;border-left:1px solid #d9d6ca}.dato:first-child{padding-left:0;border-left:0}.dato>svg{flex:none}.dato span{display:block;font-size:12px;color:#52656b;line-height:1.3}.dato strong{display:block;font-size:20px;font-weight:800;line-height:1.23}.summary p{margin-top:5px}.plan-4 .plhead>div:first-child{height:125px;width:114px}.plan-4 .plhead{margin-bottom:19px}.plan-4 .summary{margin-top:13px}.plan-4 .body{margin-bottom:15px}.outlook{margin-top:23px;display:grid;grid-template-columns:1fr 1.18fr;gap:25px}.outlook span{font-size:13px;color:#765a2e;font-weight:800;letter-spacing:1px;text-transform:uppercase}.outlook p{margin:6px 0 0;font:400 24px/1.17 Georgia,serif;letter-spacing:-.6px}.intro .bridge{border-top:1px solid #d6d4c8;padding-top:13px;margin:15px 0 0;line-height:1.4;font-size:17px;max-width:590px}.plan .plhead{gap:19px;align-items:center;margin-bottom:18px;padding-bottom:13px}.plan .plhead>div:first-child{width:99px;height:111px;flex:none}.plhead .title{padding:0 0 0 19px;flex:1}.title h2{font-size:40px;margin-top:4px}.title .alcance{padding:9px 0 0}.title .dato{gap:6px;padding:0 13px}.title .dato:first-child{padding-left:0}.title .dato span{font-size:11.5px}.title .dato strong{font-size:15px}.title .dato svg{width:18px!important}.more{margin-top:18px}.more h4{margin:0 0 12px;font-weight:600;font-size:16px;letter-spacing:-.15px;color:#6d532f}.featuregrid{display:grid;grid-template-columns:repeat(3,1fr);gap:17px}.featuregrid article{border-top:2px solid #b29662;padding-top:7px}.featuregrid strong{font-size:16px;line-height:1.25}.featuregrid p{margin:5px 0 0;font-size:15px;line-height:1.4;color:#405860}.plan-4 .body{margin-bottom:12px}.plan-4 .more{margin-top:14px}.plan-4 .featuregrid p{font-size:14.5px}.plan .plhead{gap:15px}.plhead>.title{min-width:0}.plhead .title .over{max-width:275px;text-wrap:balance}.plhead>.alcance{display:grid;flex:none;gap:8px;align-content:center;margin-left:auto;padding:0 0 0 5px;min-width:125px}.plhead>.alcance .dato{border:0;padding:0;gap:6px}.plhead>.alcance .dato svg{width:16px!important}.plhead>.alcance .dato span{font-size:11.5px;line-height:1.1}.plhead>.alcance .dato strong{font-size:14px;line-height:1.2}.plan .plhead{display:grid;grid-template-columns:94px 1fr;grid-template-rows:auto auto;column-gap:22px;row-gap:9px;align-items:center;padding-bottom:13px}.plan .plhead>div:first-child{grid-row:1/3;width:86px;height:100px}.plan .plhead .title{grid-column:2;padding:0;border:0;align-self:end}.plan .plhead .title .over{max-width:none;font-size:11px}.plan .plhead .title h2{margin-top:3px;font-size:39px}.plan .plhead>.alcance{grid-column:2;align-self:start;margin:0;padding:0;display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:10px;justify-content:start}.plan .plhead>.alcance .dato{gap:8px}.plan .plhead>.alcance .dato strong{font-size:15px}.plan .plhead>.alcance .dato span{font-size:12px}.compare h2{font:400 39px/1.15 Georgia,serif;letter-spacing:-1.4px;margin:6px 0 18px}.models,.values{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));column-gap:15px;text-align:center}.models{padding:2px 0 17px}.models .lock{width:60px;height:65px;margin:0 auto 9px}.models h3{font:400 23px/1.15 Georgia,serif;letter-spacing:-.8px}.models p{font-size:12px;color:#546771;margin-top:5px}.cat{border-top:1px solid #d4d5c9;padding:9px 0 5px;font-size:13px;color:#765a2e;font-weight:800}.values{padding:4px 0 10px;align-items:start}.values>div{font-size:14px;line-height:1.32;text-wrap:pretty}.comparegrid>div.values:first-of-type{font-weight:600}.matrix{width:100%;table-layout:fixed;border-collapse:collapse;font-size:14px;color:#173842}.matrix td,.matrix th{text-align:center;padding:7px 4px;line-height:1.25}.matrix th[scope=row]{text-align:left;font-weight:400;padding-left:0}.matrix .lock{width:44px;height:48px;margin:0 auto 6px}.matrix thead th{font:400 17px/1.15 Georgia,serif;padding:0 0 10px}.matrix thead strong{font-weight:400}.matrix .legend{color:#64726e;font-size:12px;text-align:left;padding-left:0;vertical-align:bottom;padding-bottom:12px}.matrix svg{vertical-align:middle}.matrix .dash{color:#83908b}.legend svg,.legend .dash{display:inline-block;width:16px;text-align:center}.matrix tbody tr{border-bottom:1px solid #e2e4dd}.matrix tbody tr:last-child{border-bottom:0}.matrix .matrixband th{padding:8px 8px;text-align:left;font-size:13px;letter-spacing:.3px;color:#314e55;background:#eef1ee}.matrix .matrixband:nth-last-child(4) th{color:#725728;background:#f6efdf}.compare h2{margin:5px 0 12px}.fieldguide{padding:32px 36px}.fieldguide h2{font:400 39px/1.12 Georgia,serif;letter-spacing:-1.65px;margin:7px 0 21px}.offers{display:grid;gap:12px}.offer{position:relative;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:17px 20px 16px 24px;border-radius:16px;overflow:hidden}.offer .copy{position:relative;z-index:1;flex:1}.offer h3{font:400 32px/1.05 Georgia,serif;letter-spacing:-1px;margin:3px 0 7px}.offer small{font-size:11.5px;font-weight:800;letter-spacing:.28px}.offer p{font-size:16px;line-height:1.36;text-wrap:pretty}.offer strong{display:block;margin-top:9px;font-size:13px;line-height:1.3}.scene-art{width:86px;flex:none}.counter{background:#e5ebe9;color:#183640}.counter .glint,.order .glint{stroke:#92703b}.order{background:#f4f1ea;color:#243c45}.network{background:radial-gradient(ellipse at 110% 40%,#38545b,#173541 70%);color:#fffcf5}.network small,.network strong,.network .scene-art{color:#f0d39c}.node{fill:#294953}.core{fill:#dfbc7b}.fieldguide footer{border:0}.plan-4 .featuregrid article{border:0;background:#f5f4ee;border-radius:9px;padding:10px}.plan-4 .featuregrid{gap:8px}.plan-4 .featuregrid strong{font-size:15.5px}.plan-4 .featuregrid p{font-size:14px;line-height:1.32}.chooser{padding:30px 33px 32px}.chooser h2{font:400 40px/1.08 Georgia,serif;letter-spacing:-1.65px;margin:6px 0 17px}.lineup,.options{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;text-align:center}.edition{padding:11px 3px 10px;border-radius:17px}.v0{--ink:#1e3946;--tint:#e0e9ec}.v1{--ink:#235c61;--tint:#e6f2ee}.v2{--ink:#84571e;--tint:#f6ead3}.edition{background:linear-gradient(155deg,var(--tint) 50%,#fff 145%)}.edition .lock{width:55px;height:63px;margin:0 auto 5px;mix-blend-mode:multiply}.edition h3{font:400 23px/1.1 Georgia,serif;color:var(--ink);letter-spacing:-.6px}.edition p{font-size:12px;line-height:1.2;margin-top:5px}.facet{margin-top:15px}.facetname{display:flex;align-items:center;gap:6px;font-size:12.5px;font-weight:800;letter-spacing:.25px;color:#4e6367;margin:0 0 7px}.options>div{padding:3px 5px}.options b{display:block;font-weight:800;font-size:16.5px;line-height:1.17;color:var(--ink);letter-spacing:-.4px;text-wrap:balance}.options p{font-size:13.5px;line-height:1.33;margin:5px auto 0;max-width:175px;text-wrap:pretty}.facet:first-of-type .options b{font-size:21px}.chooser footer{border:0}
.chooser .lineup,.chooser .options{grid-template-columns:repeat(3,minmax(0,1fr));gap:0 12px;text-align:left}
.chooser .edition{padding:10px 10px 11px}.chooser .edition .lock{margin:0 0 5px}
.chooser .facet{margin-top:15px}.chooser .facetname{margin:0 0 6px;padding-left:8px}
.chooser .options{grid-template-rows:auto auto;row-gap:4px;align-items:stretch}
.chooser .options>div{display:grid;grid-row:span 2;grid-template-rows:subgrid;padding:0 10px;align-items:baseline}
.chooser .options b,.chooser .options p{width:100%;max-width:none;margin:0;text-align:left;text-wrap:pretty}
.chooser .options b{line-height:1.23}.chooser .options p{line-height:1.36}
.invitation{padding:0;background:#f8f5ee}.invite-hero{height:445px;position:relative;overflow:hidden;background:#163541;color:#fffaf0;padding:33px 42px}.invite-hero header{display:flex;align-items:center;justify-content:flex-start;gap:7px;font-size:24px;letter-spacing:-1px}.invite-hero header svg{width:34px;height:34px}.invite-art{position:absolute;width:350px;right:-112px;top:14px;opacity:.105;transform:rotate(-8deg)}.invite-intro{position:relative;max-width:525px;margin-top:42px}.invite-intro span{font-size:13px;color:#e6ca92;font-weight:800;letter-spacing:1.5px;text-transform:uppercase}.invite-intro h2{font:400 58px/1.02 Georgia,serif;letter-spacing:-2px;margin:9px 0 17px}.invite-intro p{font-size:18px;line-height:1.43;max-width:438px;color:#ebece5}.invite-contact{display:grid;grid-template-columns:1fr 133px;gap:28px;align-items:center;padding:35px 42px 0}.invite-copy h3{font-size:31px;letter-spacing:-1.25px}.invite-copy p{font-size:17px;line-height:1.45;margin:9px 0 18px}.invite-link{background:#193744;color:#fffcf3;display:inline-flex;align-items:center;gap:16px;padding:11px 14px;border-radius:6px;font-size:15px;font-weight:800;text-decoration:none}.invite-link span{color:#e6ca92}.invite-phone{display:block;color:#263e46;text-decoration:none;font-size:17px;font-weight:600;margin-top:9px}.invite-contact figure{margin:0;text-align:center}.invite-contact figure svg{display:block;width:100%}.invite-contact figcaption{font-size:11px;color:#49606a;margin-top:6px;letter-spacing:0}.invitation footer{border:0}.invite-copy .invite-plain{margin:14px 0 0;font-size:16px}.invite-plain a{color:#193744;text-underline-offset:3px}.invite-signature{margin-top:16px}.invite-signature strong{display:block;font:400 28px/1.15 Georgia,serif}.invite-signature a{display:inline-block;margin-top:2px;color:#193744;text-decoration:none;font-size:17px}.brandcover{padding:0;background:#f6f3eb;isolation:isolate}.brandcover .sweep{position:absolute;inset:0;width:100%;height:100%;z-index:-1}.brandcover .identity{position:absolute;top:18.6%;left:0;right:0;text-align:center}.brandcover .lock{width:230px;height:247px;margin:0 auto;mix-blend-mode:multiply}.brandcover .identity p{font:600 13px/1.5 M,sans-serif;letter-spacing:2px;text-transform:uppercase;color:#334e57;margin:22px 0}.brandcover footer{border:0;color:#e7e2d4;left:42px;right:42px;bottom:24px;letter-spacing:.5px}</style>
<section class="brandcover"><svg class="sweep" viewBox="0 0 680 824" preserveAspectRatio="none" aria-hidden="true"><path d="M-20 695C169 686 285 557 454 588C563 609 639 552 700 444V850H-20Z" fill="#b38b47"/><path d="M-20 710C167 702 290 568 455 596C580 619 652 549 700 449V850H-20Z" fill="#173541"/><path d="M-20 763C173 756 301 617 479 640C583 653 655 605 700 542V850H-20Z" fill="#152b36"/></svg><div class="identity">${logo('portada')}<p>Software de gestión comercial</p></div><footer><span>Presentación comercial</span><span>01 &nbsp;/&nbsp; 07</span></footer></section><section class="intro cover2"><div class="coverbar">${logo('home')}<span>Software de gestión comercial</span></div><div class="coverlead"><h1>Un software que te acompaña<br>en el crecimiento de tu empresa.</h1></div><figure class="display"><div class="device"><img src="${ui('caja')}"></div><figcaption>Perla en el mostrador · Vista de caja</figcaption></figure><div class="outlook"><div><span>Hoy</span><p>¿Qué queda en la góndola?</p></div><div><span>Mañana</span><p>¿Cuánto rinde tu segunda sucursal?</p></div></div><p class="bridge">Perla conecta las ventas, los pedidos y el stock para que puedas responder las dos preguntas.</p>${fol(1)}</section>
${plan(
  2,
  'Negra',
  'black',
  'el mostrador',
  'Cobrás y el stock queda al día.',
  'Escaneás, cobrás y la mercadería se descuenta del stock. Al cerrar el turno, sabés cuánto entró en caja y qué conviene reponer para mañana.',
  [
    [
      ['store', 'Local de venta', '1'],
      ['team', 'Usuarios', 'Hasta 3'],
    ],
    'Caja por turno, ventas por unidad o por peso y alertas cuando un producto llega al mínimo.',
  ],
  cap('caja', 'pay', 'Caja · Una compra de tres artículos, lista para cobrar.'),
)}
${plan(
  3,
  'Blanca',
  'white',
  'el comercio y su depósito',
  'Un pedido. Dos entregas.',
  'Un cliente compra 10 cajas y las retira en dos partes. Hoy se lleva 6. Desde el pedido, emitís el remito, facturás esas 6 cajas y registrás el cobro. El viernes, tu equipo sabe cómo seguir.',
  [
    [
      ['store', 'Locales de venta', 'Hasta 2'],
      ['depot', 'Depósito', '1'],
      ['team', 'Usuarios', 'Hasta 10'],
    ],
    'Conservás las funciones del plan Perla Negra y sumás cuentas corrientes, órdenes de compra y traslados. Personalizá el menú y los módulos que usa tu equipo.',
  ],
  flow,
)}
${plan(
  4,
  'Dorada',
  'gold',
  'la red de sucursales',
  '¿Qué local aporta más a tu ganancia?',
  'Centro lidera en facturación. Sur vende menos, pero tiene gastos más bajos. Compará sus resultados después de gastos y descubrí cuánto aporta cada local a la ganancia de toda la red.',
  [
    [
      ['depot', 'Locales y depósitos', 'Según contrato'],
      ['team', 'Usuarios', 'Sin límite'],
    ],
    'El plan Perla Dorada suma reposición en red y resultados consolidados. Acordamos con vos los reportes e integraciones a medida.',
  ],
  net,
)}
${compare()}<section class="invitation"><div class="invite-hero"><header>${signature}<b>Perla</b></header><div class="invite-art" aria-hidden="true">${signature}</div><div class="invite-intro"><span>Hablemos de tu comercio</span><h2>¿Qué te gustaría<br>resolver primero?</h2><p>Una caja que cierra con diferencias. Un pedido que se entrega en partes. Una sucursal que vende más y deja menos.</p></div></div><div class="invite-contact"><div class="invite-copy"><h3>Veámoslo en Perla.</h3><p>Elegí un caso de tu negocio. En la demo recorremos ese ejemplo con vos y vemos qué plan te conviene.</p><p class="invite-plain">Escribime por <a href="${address}">WhatsApp</a> para agendar la demo.</p><div class="invite-signature"><strong>Agustín</strong><a href="tel:+542494567818">249 456 7818</a></div></div><figure><a href="${address}" aria-label="Abrir WhatsApp">${qrSvg}</a><figcaption>Escaneá para escribirnos</figcaption></figure></div>${fol(6)}</section></html>`;
(async () => {
  const b = await chromium.launch({ channel: 'chrome' });
  try {
    const p = await b.newPage();
    await p.setContent(html);
    await p.evaluate(() => document.fonts.ready);
    console.log(
      await p
        .locator('section')
        .evaluateAll((ps) =>
          ps.map((s) =>
            Math.round(
              s.querySelector('footer').getBoundingClientRect().top -
                s.querySelector('footer').previousElementSibling.getBoundingClientRect().bottom,
            ),
          ),
        ),
    );
    await p.emulateMedia({ media: 'print' });
    const geometry = await p.locator('.chooser').evaluate((el) => {
      const headers = Array.from(el.querySelectorAll('.edition h3')).map(
        (e) => e.getBoundingClientRect().left,
      );
      return Array.from(el.querySelectorAll('.options')).map((row) => {
        const targets = Array.from(row.children);
        for (const selector of ['b', 'p']) {
          const boxes = targets.map((e) => e.querySelector(selector).getBoundingClientRect());
          if (
            Math.max(...boxes.map((v) => v.top)) - Math.min(...boxes.map((v) => v.top)) > 0.5 ||
            boxes.some((v, i) => Math.abs(v.left - headers[i]) > 0.5)
          )
            throw Error('Desalineación ' + selector);
        }
        return true;
      });
    });
    console.log('Filas alineadas:', geometry.length);
    await p.pdf({
      path: 'output/pdf/Perla-presentacion-comercial.pdf',
      printBackground: true,
      preferCSSPageSize: true,
    });
  } finally {
    await b.close();
  }
})();
