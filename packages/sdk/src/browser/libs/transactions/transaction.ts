import { OPENPERF_ATTR } from "@openperf/shared/attributes";

import type { BrowserSpan } from "../spans";
import { getNowMs } from "../time";
import { FINAL_TIMEOUT_MS, HIDDEN_CANCELLATION_REASON, IDLE_TIMEOUT_MS } from "./constants";

export interface TransactionParams {
  onEnd: () => void;
  span: BrowserSpan;
}

export class Transaction {
  private activities = 0;
  private ended = false;
  private endTimeMs: number | undefined;
  private idleTimer: ReturnType<typeof setTimeout> | undefined;
  private readonly finalTimer: ReturnType<typeof setTimeout>;

  constructor(private readonly params: TransactionParams) {
    this.finalTimer = setTimeout(() => this.end(), FINAL_TIMEOUT_MS);
    this.scheduleIdleEnd();
  }

  private scheduleIdleEnd(): void {
    this.idleTimer = setTimeout(() => this.end(), IDLE_TIMEOUT_MS);
  }

  get span(): BrowserSpan {
    return this.params.span;
  }

  cancel(): void {
    if (!this.ended && this.activities > 0) {
      this.params.span.setAttribute(OPENPERF_ATTR.cancellationReason, HIDDEN_CANCELLATION_REASON);
    }

    this.end();
  }

  end(): void {
    if (this.ended) {
      return;
    }

    this.ended = true;
    clearTimeout(this.idleTimer);
    clearTimeout(this.finalTimer);
    this.params.span.end(
      this.activities > 0 ? getNowMs() : (this.endTimeMs ?? this.params.span.startTimeMs),
    );
    this.params.onEnd();
  }

  startActivity(timeoutMs?: number): (timeMs?: number) => void {
    this.activities += 1;
    clearTimeout(this.idleTimer);
    let done = false;
    let expiry: ReturnType<typeof setTimeout> | undefined;

    const finish = (timeMs: number | undefined) => {
      if (done || this.ended) {
        return;
      }

      done = true;
      clearTimeout(expiry);
      this.activities -= 1;

      if (timeMs === undefined) {
        this.endTimeMs ??= getNowMs();
      } else {
        this.endTimeMs = Math.max(this.endTimeMs ?? timeMs, timeMs);
      }

      if (this.activities === 0) {
        this.scheduleIdleEnd();
      }
    };

    if (timeoutMs !== undefined) {
      expiry = setTimeout(() => finish(undefined), timeoutMs);
    }

    return (timeMs = getNowMs()) => finish(timeMs);
  }
}
