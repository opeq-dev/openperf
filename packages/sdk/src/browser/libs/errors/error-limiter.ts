import {
  ATTR_EXCEPTION_MESSAGE,
  ATTR_EXCEPTION_STACKTRACE,
  ATTR_EXCEPTION_TYPE,
  OPENPERF_ATTR,
} from "@openperf/shared/attributes";

import type { Attributes } from "../../../core";
import { ERROR_WINDOW_MS, MAX_ERRORS_PER_WINDOW } from "./constants";

export class ErrorLimiter {
  private readonly sent = new Map<string, number>();

  admit(exception: Attributes): boolean {
    const nowMs = performance.now();
    const signature = JSON.stringify([
      exception[ATTR_EXCEPTION_TYPE],
      exception[ATTR_EXCEPTION_MESSAGE],
      exception[ATTR_EXCEPTION_STACKTRACE],
      exception[OPENPERF_ATTR.errorFingerprint],
    ]);

    [...this.sent]
      .filter(([, sentAtMs]) => nowMs - sentAtMs >= ERROR_WINDOW_MS)
      .forEach(([key]) => this.sent.delete(key));

    if (this.sent.has(signature) || this.sent.size >= MAX_ERRORS_PER_WINDOW) {
      return false;
    }

    this.sent.set(signature, nowMs);
    return true;
  }
}
