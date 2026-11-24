import { DEFAULT_PAUSE_MS, MAX_PAUSE_MS } from "./constants";

const readRetryAfterMs = (retryAfter: null | string) => {
  const text = retryAfter?.trim() ?? "";

  if (/^\d+$/u.test(text)) {
    return Number(text) * 1000;
  }

  const delayMs = Date.parse(text) - Date.now();
  return delayMs > 0 ? delayMs : DEFAULT_PAUSE_MS;
};

export class SendPause {
  private untilMs = 0;

  getRemainingMs(): number {
    return Math.max(0, this.untilMs - performance.now());
  }

  isActive(): boolean {
    return this.getRemainingMs() > 0;
  }

  start(retryAfter: null | string): void {
    this.untilMs = performance.now() + Math.min(readRetryAfterMs(retryAfter), MAX_PAUSE_MS);
  }
}
