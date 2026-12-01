type Kind = 'interactive' | 'import' | 'barrier';
type Item<T> = { value: T; session: string | null; kind: Kind };

export function classifyWorkerRequest(operation: string, payload: unknown): Kind {
  if (['sales.complete', 'products.search', 'products.get', 'stock.list'].includes(operation)) return 'interactive';
  if (
    operation === 'control.execute' &&
    payload !== null &&
    typeof payload === 'object' &&
    'action' in payload &&
    payload.action === 'openingImportCommit'
  )
    return 'import';
  return 'barrier';
}

/** Preserve per-session order and never cross global state changes. */
export class SessionFairScheduler<T> {
  private readonly queue: Item<T>[] = [];
  private burstCount = 0;
  private lastSession: string | null | undefined;
  get size(): number {
    return this.queue.length;
  }
  constructor(private readonly burst: number) {
    if (!Number.isInteger(burst) || burst < 1) throw new Error('Cuota inválida.');
  }
  push(value: T, session: string | null, kind: Kind): void {
    this.queue.push({ value, session, kind });
  }
  next(): T | undefined {
    if (!this.queue.length) return undefined;
    const barrier = this.queue.findIndex((item) => item.kind === 'barrier');
    const limit = barrier < 0 ? this.queue.length : barrier;
    if (limit === 0) {
      this.burstCount = 0;
      return this.queue.shift()!.value;
    }
    const firstBySession = new Set<string | null>();
    const eligible: number[] = [];
    for (let i = 0; i < limit; i++) {
      const item = this.queue[i]!;
      if (!firstBySession.has(item.session)) eligible.push(i);
      firstBySession.add(item.session);
    }
    const find = (kind: Kind) => {
      const matching = eligible.filter(i => this.queue[i]!.kind === kind);
      return matching.find(i => this.queue[i]!.session !== this.lastSession) ?? matching[0];
    };
    const index =
      (this.burstCount >= this.burst ? find('import') : find('interactive')) ?? eligible[0]!;
    const item = this.queue.splice(index, 1)[0]!;
    this.lastSession = item.session;
    this.burstCount = item.kind === 'interactive' ? this.burstCount + 1 : 0;
    return item.value;
  }
}
