/** Availability is a display value; callers must still check and write in one transaction. */
export function availableToReserve(physicalUsable: number, reserved: number): number {
  if (
    !Number.isSafeInteger(physicalUsable) ||
    physicalUsable < 0 ||
    !Number.isSafeInteger(reserved) ||
    reserved < 0
  ) {
    throw new RangeError('Las cantidades deben ser enteros no negativos.');
  }
  return Math.max(0, physicalUsable - reserved);
}
