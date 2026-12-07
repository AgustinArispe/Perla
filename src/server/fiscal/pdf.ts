import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import QRCode from 'qrcode';
import type { FiscalRow } from '../../shared/fiscal';
import { formatMoney, quantityInput } from '../../domain/values';
export async function fiscalPdf(row: FiscalRow) {
  const doc = await PDFDocument.create(),
    font = await doc.embedFont(StandardFonts.Helvetica);
  const i = row.payload,
    p = i.issuer,
    authorized = row.state === 'AUTORIZADA';
  const credit = !!i.assoc;
  const title =
    (credit ? 'Nota de crédito ' : 'Factura ') +
    ([1, 3].includes(i.type) ? 'A' : [6, 8].includes(i.type) ? 'B' : 'C');
  let page = doc.addPage(),
    y = 790;
  function line(value: string, size = 11) {
    const safe = [...value.replace(/\s+/g, ' ')]
      .map((ch) => {
        try {
          font.encodeText(ch);
          return ch;
        } catch {
          return '?';
        }
      })
      .join('');
    let part = '';
    for (const ch of safe) {
      if (font.widthOfTextAtSize(part + ch, size) > 510) {
        draw(part);
        part = '';
      }
      part += ch;
    }
    draw(part);
    function draw(s: string) {
      if (y < 75) {
        page = doc.addPage();
        y = 790;
      }
      page.drawText(s, { x: 42, y, font, size, color: rgb(0.08, 0.18, 0.21) });
      y -= size + 7;
    }
  }
  if (!authorized || p.environment === 'homologacion')
    line(
      p.environment === 'homologacion'
        ? 'HOMOLOGACIÓN · SIN VALIDEZ FISCAL'
        : 'BORRADOR · SIN VALIDEZ FISCAL',
      15,
    );
  line(title + ' · Código ' + i.type, 22);
  line(p.name, 16);
  line(
    'CUIT ' +
      p.cuit +
      ' · ' +
      { RI: 'Responsable inscripto', MONO: 'Monotributista', EXENTO: 'IVA exento' }[p.tax],
  );
  line(p.address);
  line('Ingresos brutos ' + p.iibb + ' · Inicio de actividades ' + p.start);
  line(
    'Punto de venta ' +
      String(p.point).padStart(5, '0') +
      ' · N.º ' +
      (authorized ? String(row.number).padStart(8, '0') : 'pendiente') +
      ' · ' +
      i.date,
  );
  line('Receptor · ' + i.receiver.name);
  line('Domicilio · ' + i.receiver.address);
  line(
    {
      1: 'IVA responsable inscripto',
      4: 'IVA exento',
      5: 'A consumidor final',
      6: 'Responsable monotributo',
    }[i.receiver.condition] +
      ' · ' +
      { 80: 'CUIT', 96: 'DNI', 99: 'Sin identificar' }[i.receiver.docType] +
      ' ' +
      (i.receiver.docType === 99 ? '' : i.receiver.doc),
  );
  const origins=i.commercialOrigins?.map(d=>d.kind+' '+d.reference)??[];
  if(i.remittance)origins.push('REM '+i.remittance.number);
  if(origins.length)line('Documentos asociados · '+origins.join(' · '));
  if (i.assoc)
    line('Comprobante asociado · ' + i.assoc.type + ' / ' + i.assoc.point + ' / ' + i.assoc.number);
  y -= 10;
  for (const item of i.items) {
    const qty = quantityInput(item.quantity, item.unit === 'KG' ? 'KG' : 'UNIT');
    line(
      item.name +
        ' · ' +
        qty +
        ' ' +
        (item.unit === 'KG' ? 'kg' : 'un.') +
        ' × ' +
        formatMoney(item.price) +
        (item.discount ? ' · Descuento ' + formatMoney(item.discount) : '') +
        ' · ' +
        formatMoney(item.total),
    );
  }
  for (const v of i.vat)
    line(
      'Base imponible ' +
        formatMoney(v.base) +
        ' · IVA ' +
        ({ 3: '0', 4: '10,5', 5: '21', 6: '27', 8: '5', 9: '2,5' } as Record<number, string>)[
          v.id
        ] +
        '% ' +
        formatMoney(v.tax),
    );
  if (i.receiver.condition === 5 && p.tax === 'RI') {
    line('Régimen de Transparencia Fiscal al Consumidor (Ley 27.743)');
    line('IVA Contenido ' + formatMoney(i.vat.reduce((sum, v) => sum + v.tax, 0)));
    line('Otros Impuestos Nacionales Indirectos ' + formatMoney(0));
  }
  if (i.receiver.condition === 6 && p.tax === 'RI')
    line(
      'El crédito fiscal discriminado en el presente comprobante, sólo podrá ser computado a efectos del Régimen de Sostenimiento e Inclusión Fiscal para Pequeños Contribuyentes de la Ley Nº 27.618.',
    );
  line('Total ARS ' + formatMoney(i.source.total), 17);
  if (authorized) {
    if (y < 175) {
      page = doc.addPage();
      y = 790;
    }
    line('CAE ' + row.cae + ' · Vencimiento ' + row.expires);
    const data = {
      ver: 1,
      fecha: i.date,
      cuit: Number(p.cuit),
      ptoVta: p.point,
      tipoCmp: i.type,
      nroCmp: row.number,
      importe: i.source.total / 100,
      moneda: 'PES',
      ctz: 1,
      tipoDocRec: i.receiver.docType,
      nroDocRec: Number(i.receiver.doc),
      tipoCodAut: 'E',
      codAut: Number(row.cae),
    };
    const png = await QRCode.toBuffer(
      'https://www.arca.gob.ar/fe/qr/?p=' + Buffer.from(JSON.stringify(data)).toString('base64'),
    );
    page.drawImage(await doc.embedPng(png), { x: 42, y: y - 110, width: 110, height: 110 });
  }
  return {
    base64: Buffer.from(await doc.save()).toString('base64'),
    name:
      (authorized ? '' : 'Borrador-') +
      title.replaceAll(' ', '-') +
      '-' +
      p.point +
      '-' +
      (row.number ?? i.source.number) +
      '.pdf',
  };
}
