/** Experimental benchmark override, never supplied by an HTTP request. */
export function openingChunkSize(raw: string | undefined): number {
  if (!raw || !/^[0-9]+$/.test(raw)) return 500;
  const value = Number(raw);
  return value >= 1 && value <= 500 ? value : 500;
}
