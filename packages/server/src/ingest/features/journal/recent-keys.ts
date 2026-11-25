import { RECENT_KEYS_LIMIT } from "./constants";
import { KeySet } from "./key-set";

interface RecentKeysParams {
  limit?: number;
  now?: (() => number) | undefined;
  windowMs: number;
}

export class RecentKeys {
  private readonly now: () => number;
  private current: KeySet | undefined;
  private previous: KeySet | undefined;
  private rotatedAt: number;

  constructor(private readonly params: RecentKeysParams) {
    this.now = params.now ?? (() => Date.now());
    this.rotatedAt = this.now();
  }

  private rotate() {
    if (
      this.now() - this.rotatedAt >= this.params.windowMs ||
      (this.current?.size ?? 0) >= (this.params.limit ?? RECENT_KEYS_LIMIT)
    ) {
      this.previous = this.current;
      this.current = undefined;
      this.rotatedAt = this.now();
    }
  }

  has(high: number, low: number) {
    if (this.params.windowMs === 0 || (high === 0 && low === 0)) {
      return false;
    }

    this.rotate();

    return (this.current?.has(high, low) ?? false) || (this.previous?.has(high, low) ?? false);
  }

  add(high: number, low: number) {
    if (this.params.windowMs === 0 || (high === 0 && low === 0)) {
      return;
    }

    this.rotate();
    this.current ??= new KeySet();
    this.current.add(high, low);
  }
}
