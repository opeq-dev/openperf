import type { ApiErrorCode } from "@openperf/shared";

import type { TelemetryErrorKind } from "./types";

export class TelemetryError extends Error {
  constructor(
    readonly kind: TelemetryErrorKind,
    readonly code: ApiErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "TelemetryError";
  }
}
