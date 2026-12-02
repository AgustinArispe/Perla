const lotIdPattern = /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i;

export function lotIdFromLink(value: string): string {
  const input = value.trim();
  if (lotIdPattern.test(input)) return input.toLowerCase();
  try {
    const id = new URL(input, window.location.origin).searchParams.get('lote') ?? '';
    return lotIdPattern.test(id) ? id.toLowerCase() : '';
  } catch {
    return '';
  }
}

export function lotLink(id: string): string {
  const url = new URL('/', window.location.origin);
  url.searchParams.set('lote', id);
  return url.href;
}
