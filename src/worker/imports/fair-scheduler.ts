/** Prototype only: does not reorder production requests or own transactions. */
export class ImportFairScheduler<T> {
  private readonly interactive: T[] = [];
  private readonly imports: T[] = [];
  private interactiveCount = 0;

  constructor(private readonly burst: number) {
    if (!Number.isInteger(burst) || burst < 1) throw new Error('Cuota inválida.');
  }

  enqueueInteractive(value: T): void {
    this.interactive.push(value);
  }
  enqueueImport(value: T): void {
    this.imports.push(value);
  }

  next(): T | undefined {
    if (this.imports.length && (!this.interactive.length || this.interactiveCount >= this.burst)) {
      this.interactiveCount = 0;
      return this.imports.shift();
    }
    if (this.interactive.length) {
      this.interactiveCount++;
      return this.interactive.shift();
    }
    return undefined;
  }
}
