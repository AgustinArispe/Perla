import { useQuery } from '@tanstack/react-query';
import { lotLink } from './lot-links';

export function LotLabel({ id, code, product, expiresOn }: {
  id: string;
  code: string;
  product: string;
  expiresOn: string | null;
}) {
  const qr = useQuery({
    queryKey: ['lot-label', id],
    queryFn: async () => {
      const { toDataURL } = await import('qrcode');
      return toDataURL(lotLink(id), { width: 240, margin: 3, errorCorrectionLevel: 'M' });
    },
  });

  return (
    <div className="plain-fields">
      <strong>{product} · Lote {code}</strong>
      {expiresOn && <small>Vence {expiresOn}</small>}
      {qr.isPending && <p role="status">Preparando etiqueta…</p>}
      {qr.isError && <p role="alert">No se pudo preparar la etiqueta.</p>}
      {qr.data && (
        <>
          <img src={qr.data} width={160} height={160} alt={`Código QR para consultar el lote ${code}`} />
          <a className="button secondary small" href={qr.data} download={`perla-lote-${id}.png`}>Descargar código QR</a>
        </>
      )}
    </div>
  );
}
