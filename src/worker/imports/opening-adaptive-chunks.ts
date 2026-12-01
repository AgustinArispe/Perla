/** Experimental controller; the next chunk is adjusted only after a successful commit. */
export class AdaptiveOpeningChunks {
  private current = 1;

  size(): number {
    return this.current;
  }

  completed(durationMs: number): void {
    if (durationMs > 0.75) this.current = Math.max(1, Math.floor(this.current / 2));
    else if (durationMs < 0.25) this.current = Math.min(20, this.current + 1);
  }
}
