import type { ApiErrorCode } from "@openperf/shared";

export class AuditError extends Error {
  constructor(
    readonly code: Extract<ApiErrorCode, "CURSOR_INVALID">,
    message: string,
  ) {
    super(message);
    this.name = "AuditError";
  }
}
