import { expect, it, vi } from 'vitest';
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync } from 'node:child_process';
import { arca, checkConnection } from '../../src/server/fiscal/arca';
import type { Profile } from '../../src/shared/fiscal';

it('informa el certificado faltante, firma el ticket y reutiliza la sesión WSAA', async () => {
  const root = await mkdtemp(join(tmpdir(), 'perla-fiscal-test-'));
  const p: Profile = {
    cuit: '20123456786',
    name: 'Prueba',
    address: 'Centro 123',
    iibb: 'Exento',
    start: '2020-01-01',
    tax: 'MONO',
    point: 1,
    environment: 'homologacion',
    enabled: true,
  };
  const folder = join(root, p.environment, p.cuit);
  vi.stubEnv('PERLA_ARCA_DIR', root);
  vi.stubEnv('PERLA_ARCA_CACHE', join(root, 'tickets'));
  try {
    await expect(arca.last(p, 11)).rejects.toThrow('Falta instalar el certificado');
    await mkdir(folder, { recursive: true });
    execFileSync(
      'openssl',
      [
        'req',
        '-new',
        '-x509',
        '-newkey',
        'rsa:2048',
        '-nodes',
        '-days',
        '1',
        '-subj',
        '/CN=Prueba',
        '-keyout',
        join(folder, 'key.pem'),
        '-out',
        join(folder, 'cert.pem'),
      ],
      { stdio: 'ignore' },
    );
    let logins = 0;
    const mock = vi.fn(async (url: string, opts: RequestInit) => {
      let body: string;
      if (url.includes('LoginCms')) {
        logins++;
        const cms = /<in0>([^<]+)<\/in0>/.exec(String(opts.body))![1]!;
        const path = join(root, 'signed.der');
        await writeFile(path, Buffer.from(cms, 'base64'));
        const verified = execFileSync(
          'openssl',
          ['smime', '-verify', '-noverify', '-inform', 'DER', '-in', path],
          { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] },
        );
        expect(verified).toContain('<service>wsfe</service>');
        body =
          '<loginCmsReturn><![CDATA[<loginTicketResponse><expirationTime>' +
          new Date(Date.now() + 600000).toISOString() +
          '</expirationTime><token>test-token</token><sign>test-sign</sign></loginTicketResponse>]]></loginCmsReturn>';
      } else {
        expect(opts.body).toContain('<Token>test-token</Token>');
        body = String(opts.body).includes('FEParamGetPtosVenta')
          ? '<PtoVenta><Nro>1</Nro><Bloqueado>N</Bloqueado></PtoVenta>'
          : '<FECompUltimoAutorizadoResult><CbteNro>3</CbteNro></FECompUltimoAutorizadoResult>';
      }
      return new Response(
        '<s:Envelope xmlns:s="http://schemas.xmlsoap.org/soap/envelope/"><s:Body>' +
          body +
          '</s:Body></s:Envelope>',
      );
    });
    vi.stubGlobal('fetch', mock);
    expect(await arca.last(p, 11)).toBe(3);
    expect(await arca.last(p, 11)).toBe(3);
    expect(await checkConnection(p)).toMatchObject({ last: 3 });
    await expect(checkConnection({ ...p, point: 2 })).rejects.toThrow('punto de venta');
    expect(logins).toBe(1);
  } finally {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    await rm(root, { recursive: true, force: true });
  }
});
