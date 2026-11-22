import { KEEPALIVE_BUDGET_BYTES } from "./constants";

export class KeepaliveBudget {
  private used = 0;

  release(bytes: number): void {
    this.used -= bytes;
  }

  reserve(bytes: number): boolean {
    if (this.used + bytes > KEEPALIVE_BUDGET_BYTES) {
      return false;
    }

    this.used += bytes;
    return true;
  }
}
