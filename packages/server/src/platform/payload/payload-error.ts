import type { PayloadErrorReason } from "./types";

interface PayloadErrorParams {
  cause?: unknown;
  message: string;
  reason: PayloadErrorReason;
}

export class PayloadError extends Error {
  readonly reason: PayloadErrorReason;

  constructor({ cause, message, reason }: PayloadErrorParams) {
    super(message, { cause });
    this.name = new.target.name;
    this.reason = reason;
  }
}
