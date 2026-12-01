/** Cantidades en la unidad base histórica de cada documento. */
export type MatchableLine = {
  supplierId: string;
  productId: string;
  quantityBase: number;
  matchedBase: number;
};

export function normalizeSupplierInvoiceNumber(value: string): string {
  const normalized = value.trim().normalize('NFKC').toUpperCase();
  if (!normalized || normalized.length > 100)
    throw new Error('El número de factura debe tener entre 1 y 100 caracteres.');
  return normalized;
}

type IdentifiedLine = MatchableLine & { id: string };
type Match = { invoiceLineId: string; receiptLineId: string; quantityBase: number };

/** Sólo sirve con saldos leídos y escrituras confirmadas en la misma transacción. */
export function validateInvoiceReceiptBatch(
  invoices: readonly IdentifiedLine[],
  receipts: readonly IdentifiedLine[],
  matches: readonly Match[],
): { invoiceRemaining: Record<string, number>; receiptRemaining: Record<string, number> } {
  const invoiceLines = new Map(invoices.map((line) => [line.id, { ...line }]));
  const receiptLines = new Map(receipts.map((line) => [line.id, { ...line }]));
  if (invoiceLines.size !== invoices.length || receiptLines.size !== receipts.length)
    throw new Error('Hay líneas de documento duplicadas.');
  for (const match of matches) {
    const invoice = invoiceLines.get(match.invoiceLineId);
    const receipt = receiptLines.get(match.receiptLineId);
    if (!invoice || !receipt) throw new Error('No se encontró la línea a conciliar.');
    validateInvoiceReceiptMatch(invoice, receipt, match.quantityBase);
    invoice.matchedBase += match.quantityBase;
    receipt.matchedBase += match.quantityBase;
  }
  return {
    invoiceRemaining: Object.fromEntries(
      [...invoiceLines].map(([id, line]) => [id, line.quantityBase - line.matchedBase]),
    ),
    receiptRemaining: Object.fromEntries(
      [...receiptLines].map(([id, line]) => [id, line.quantityBase - line.matchedBase]),
    ),
  };
}

/** Valida dentro de la misma transacción en que se persiste la imputación. */
export function validateInvoiceReceiptMatch(
  invoice: MatchableLine,
  receipt: MatchableLine,
  quantityBase: number,
): { invoiceRemainingBase: number; receiptRemainingBase: number } {
  for (const line of [invoice, receipt]) {
    if (
      !Number.isSafeInteger(line.quantityBase) ||
      line.quantityBase <= 0 ||
      !Number.isSafeInteger(line.matchedBase) ||
      line.matchedBase < 0 ||
      line.matchedBase > line.quantityBase
    )
      throw new Error('Las cantidades del documento no son válidas.');
  }
  if (invoice.supplierId !== receipt.supplierId || invoice.productId !== receipt.productId)
    throw new Error('La factura y la recepción deben corresponder al mismo proveedor y producto.');
  if (
    !Number.isSafeInteger(quantityBase) ||
    quantityBase <= 0 ||
    quantityBase > invoice.quantityBase - invoice.matchedBase ||
    quantityBase > receipt.quantityBase - receipt.matchedBase
  )
    throw new Error('La cantidad supera lo pendiente de conciliar.');
  return {
    invoiceRemainingBase: invoice.quantityBase - invoice.matchedBase - quantityBase,
    receiptRemainingBase: receipt.quantityBase - receipt.matchedBase - quantityBase,
  };
}
