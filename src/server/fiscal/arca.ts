import { readFile, mkdir, writeFile, rename } from 'node:fs/promises';
import { join } from 'node:path';
import { randomUUID, createHash, X509Certificate, createPrivateKey } from 'node:crypto';
import forge from 'node-forge';
import { DOMParser } from '@xmldom/xmldom';
import { DomainError } from '../../shared/errors';
import type { Invoice, Profile } from '../../shared/fiscal';

const ns = 'http://ar.gov.afip.dif.FEV1/';
const esc = (s: string) =>
  s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const parse = (s: string) => new DOMParser().parseFromString(s, 'application/xml');
type Xml = ReturnType<typeof parse>;
const values = (xml: Pick<Xml, 'getElementsByTagNameNS'>, key: string) =>
  Array.from(xml.getElementsByTagNameNS('*', key), (e) => e.textContent ?? '');
const get = (x: Pick<Xml, 'getElementsByTagNameNS'>, k: string) => values(x, k)[0] ?? '';
const fail = (m: string): never => {
  throw new DomainError('VALIDATION', m);
};
type Ticket = { token: string; sign: string; expiration: number };
const pending = new Map<string, Promise<Ticket>>();
async function soap(url: string, action: string, body: string) {
  let raw: string;
  try {
    const res = await fetch(url, {
      method: 'POST',
      redirect: 'error',
      signal: AbortSignal.timeout(12000),
      headers: { 'Content-Type': 'text/xml; charset=utf-8', SOAPAction: '"' + action + '"' },
      body:
        '<s:Envelope xmlns:s="http://schemas.xmlsoap.org/soap/envelope/"><s:Body>' +
        body +
        '</s:Body></s:Envelope>',
    });
    raw = await res.text();
  } catch {
    return fail('ARCA no respondió. Revisá la conexión y consultá el estado.');
  }
  if (raw.length > 2000000 || !raw.includes('Envelope') || /<!DOCTYPE/i.test(raw))
    return fail('ARCA devolvió una respuesta inesperada.');
  const xml = parse(raw);
  if (get(xml, 'faultstring')) return fail(get(xml, 'faultstring').slice(0, 350));
  return xml;
}
async function ticket(p: Profile): Promise<Ticket> {
  const dir = join(process.env.PERLA_ARCA_DIR ?? '/run/perla-arca', p.environment, p.cuit);
  const certPem = await readFile(join(dir, 'cert.pem'), 'utf8').catch(() =>
    fail('Falta instalar el certificado del emisor para este ambiente.'),
  );
  const hash = createHash('sha256')
    .update(dir + certPem)
    .digest('hex');
  const active = pending.get(hash);
  if (active) return active;
  const request = (async () => {
    const cacheDir = process.env.PERLA_ARCA_CACHE ?? '/data/arca-tickets';
    const file = join(cacheDir, hash + '.json');
    try {
      const t = JSON.parse(await readFile(file, 'utf8')) as Ticket;
      if (t.expiration > Date.now() + 60000 && t.token && t.sign) return t;
    } catch {
      // A missing or unreadable ticket is renewed below.
    }
    const key = await readFile(join(dir, 'key.pem'), 'utf8').catch(() =>
      fail('Falta la clave privada del certificado fiscal.'),
    );
    const now = Date.now();
    const cms = forge.pkcs7.createSignedData();
    const cert = forge.pki.certificateFromPem(certPem);
    cms.content = forge.util.createBuffer(
      '<loginTicketRequest version="1.0"><header><uniqueId>' +
        Math.floor(now / 1000) +
        '</uniqueId><generationTime>' +
        new Date(now - 60000).toISOString() +
        '</generationTime><expirationTime>' +
        new Date(now + 11 * 3600000).toISOString() +
        '</expirationTime></header><service>wsfe</service></loginTicketRequest>',
      'utf8',
    );
    cms.addCertificate(cert);
    cms.addSigner({
      key: forge.pki.privateKeyFromPem(key),
      certificate: cert,
      digestAlgorithm: forge.pki.oids.sha256!,
    });
    cms.sign();
    const signed = forge.util.encode64(forge.asn1.toDer(cms.toAsn1()).getBytes());
    const result = await soap(
      'https://' +
        (p.environment === 'produccion' ? 'wsaa.afip.gov.ar' : 'wsaahomo.afip.gov.ar') +
        '/ws/services/LoginCms',
      '',
      '<loginCms xmlns="http://wsaa.view.sua.dvadac.desein.afip.gov"><in0>' +
        signed +
        '</in0></loginCms>',
    );
    const response = parse(get(result, 'loginCmsReturn'));
    const t = {
      token: get(response, 'token'),
      sign: get(response, 'sign'),
      expiration: Date.parse(get(response, 'expirationTime')),
    };
    if (!t.token || !t.sign || !(t.expiration > now))
      return fail('WSAA no devolvió un ticket válido.');
    await mkdir(cacheDir, { recursive: true, mode: 0o700 });
    const temp = file + randomUUID();
    await writeFile(temp, JSON.stringify(t), { mode: 0o600 });
    await rename(temp, file);
    return t;
  })();
  pending.set(hash, request);
  try {
    return await request;
  } finally {
    pending.delete(hash);
  }
}
async function call(p: Profile, method: string, params: string) {
  const t = await ticket(p);
  return soap(
    'https://' +
      (p.environment === 'produccion' ? 'servicios1.afip.gov.ar' : 'wswhomo.afip.gov.ar') +
      '/wsfev1/service.asmx',
    ns + method,
    '<' +
      method +
      ' xmlns="' +
      ns +
      '"><Auth><Token>' +
      esc(t.token) +
      '</Token><Sign>' +
      esc(t.sign) +
      '</Sign><Cuit>' +
      p.cuit +
      '</Cuit></Auth>' +
      params +
      '</' +
      method +
      '>',
  );
}
function errors(xml: Xml) {
  if (get(xml, 'Errors')) fail(values(xml, 'Msg').join(' · ').slice(0, 450) || 'Error de WSFE.');
}
const money = (v: number) => (v / 100).toFixed(2);
const compact = (date: string) => date.replaceAll('-', '');
export const arca = {
  async last(p: Profile, type: number) {
    const x = await call(
      p,
      'FECompUltimoAutorizado',
      '<PtoVta>' + p.point + '</PtoVta><CbteTipo>' + type + '</CbteTipo>',
    );
    errors(x);
    const n = get(x, 'CbteNro');
    if (!/^\d{1,8}$/.test(n)) return fail('Numeración fiscal inválida.');
    return Number(n);
  },
  async lookup(i: Invoice, n: number) {
    const x = await call(
      i.issuer,
      'FECompConsultar',
      '<FeCompConsReq><CbteTipo>' +
        i.type +
        '</CbteTipo><CbteNro>' +
        n +
        '</CbteNro><PtoVta>' +
        i.issuer.point +
        '</PtoVta></FeCompConsReq>',
    );
    if (get(x, 'Code') === '602') return null;
    errors(x);
    if (
      get(x, 'Resultado') !== 'A' ||
      Number(get(x, 'CbteDesde')) !== n ||
      Number(get(x, 'PtoVta')) !== i.issuer.point ||
      Number(get(x, 'CbteTipo')) !== i.type ||
      get(x, 'CbteFch') !== compact(i.date) ||
      Number(get(x, 'DocTipo')) !== i.receiver.docType ||
      Number(get(x, 'DocNro')) !== Number(i.receiver.doc) ||
      Math.round(Number(get(x, 'ImpTotal')) * 100) !== i.source.total
    )
      return fail('El comprobante de ARCA difiere del borrador. Revisá el punto de venta.');
    return authorization(x, 'CodAutorizacion', 'FchVto');
  },
  async issue(i: Invoice, n: number) {
    const tax = i.vat.reduce((s, v) => s + v.tax, 0);
    const assoc = i.assoc;
    const xml =
      '<FeCAEReq><FeCabReq><CantReg>1</CantReg><PtoVta>' +
      i.issuer.point +
      '</PtoVta><CbteTipo>' +
      i.type +
      '</CbteTipo></FeCabReq><FeDetReq><FECAEDetRequest><Concepto>1</Concepto><DocTipo>' +
      i.receiver.docType +
      '</DocTipo><DocNro>' +
      i.receiver.doc +
      '</DocNro><CbteDesde>' +
      n +
      '</CbteDesde><CbteHasta>' +
      n +
      '</CbteHasta><CbteFch>' +
      compact(i.date) +
      '</CbteFch><ImpTotal>' +
      money(i.source.total) +
      '</ImpTotal><ImpTotConc>0.00</ImpTotConc><ImpNeto>' +
      money(i.source.total - tax) +
      '</ImpNeto><ImpOpEx>0.00</ImpOpEx><ImpTrib>0.00</ImpTrib><ImpIVA>' +
      money(tax) +
      '</ImpIVA><MonId>PES</MonId><MonCotiz>1</MonCotiz><CondicionIVAReceptorId>' +
      i.receiver.condition +
      '</CondicionIVAReceptorId>' +
      (assoc
        ? '<CbtesAsoc><CbteAsoc><Tipo>' +
          assoc.type +
          '</Tipo><PtoVta>' +
          assoc.point +
          '</PtoVta><Nro>' +
          assoc.number +
          '</Nro><Cuit>' +
          i.issuer.cuit +
          '</Cuit><CbteFch>' +
          compact(assoc.date) +
          '</CbteFch></CbteAsoc></CbtesAsoc>'
        : '') +
      (i.vat.length
        ? '<Iva>' +
          i.vat
            .map(
              (v) =>
                '<AlicIva><Id>' +
                v.id +
                '</Id><BaseImp>' +
                money(v.base) +
                '</BaseImp><Importe>' +
                money(v.tax) +
                '</Importe></AlicIva>',
            )
            .join('') +
          '</Iva>'
        : '') +
      '</FECAEDetRequest></FeDetReq></FeCAEReq>';
    const x = await call(i.issuer, 'FECAESolicitar', xml);
    if (values(x, 'Code').includes('10016'))
      return fail('ARCA informó una diferencia de numeración. Consultá el comprobante pendiente.');
    if (get(x, 'Resultado') === 'R')
      return { rejection: values(x, 'Msg').join(' · ').slice(0, 450) || 'Rechazada por ARCA.' };
    errors(x);
    if (get(x, 'Resultado') !== 'A' || Number(get(x, 'CbteDesde')) !== n)
      return fail('Respuesta de autorización incompleta. Consultá nuevamente.');
    return authorization(x, 'CAE', 'CAEFchVto');
  },
};
function authorization(x: Xml, c: string, v: string) {
  const cae = get(x, c),
    expires = get(x, v);
  if (!/^\d{14}$/.test(cae) || !/^\d{8}$/.test(expires))
    return fail('ARCA no devolvió un CAE y vencimiento válidos.');
  return { cae, expires };
}

export async function checkConnection(p: Profile) {
  const dir = join(process.env.PERLA_ARCA_DIR ?? '/run/perla-arca', p.environment, p.cuit);
  const cert = await readFile(join(dir, 'cert.pem'))
    .then((b) => new X509Certificate(b))
    .catch(() => fail('Revisá cert.pem del emisor y el ambiente elegido.'));
  const key = await readFile(join(dir, 'key.pem'))
    .then((b) => createPrivateKey({ key: b, format: 'pem', passphrase: '' }))
    .catch(() => fail('Revisá key.pem en el servidor.'));
  if (!cert.checkPrivateKey(key)) fail('La clave privada no corresponde al certificado.');
  if (Date.now() < Date.parse(cert.validFrom) || Date.now() >= Date.parse(cert.validTo))
    fail('El certificado está vencido o todavía no tiene vigencia.');
  const xml = await call(p, 'FEParamGetPtosVenta', '');
  errors(xml);
  const point = Array.from(xml.getElementsByTagNameNS('*', 'PtoVenta')).find(
    (x) => Number(get(x, 'Nro')) === p.point,
  );
  if (!point)
    return fail('ARCA no informa ese punto de venta. Revisá el CUIT y el alta para Web Services.');
  if (
    get(point, 'Bloqueado') === 'S' ||
    !['', 'NULL', '00000000'].includes(get(point, 'FchBaja').trim().toUpperCase())
  )
    fail('El punto de venta figura bloqueado o dado de baja.');
  return { last: await arca.last(p, p.tax === 'RI' ? 6 : 11), validTo: cert.validTo };
}
