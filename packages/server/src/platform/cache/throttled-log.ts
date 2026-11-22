export class ThrottledLog {
  private lastAt = Number.NEGATIVE_INFINITY;
  private suppressed = 0;

  constructor(private readonly params: { intervalMs: number; now?: () => number }) {}

  report(write: (suppressed: number) => void) {
    const now = this.params.now?.() ?? Date.now();

    if (now - this.lastAt < this.params.intervalMs) {
      this.suppressed++;
      return;
    }

    write(this.suppressed);
    this.suppressed = 0;
    this.lastAt = now;
  }
}
