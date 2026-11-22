import type { SpanKind } from "./types";

export const SEVERITY_NUMBER_ERROR = 17;

export const SEVERITY_NUMBER_FATAL = 21;

export const SPAN_KIND_CODES: Record<SpanKind, number> = { client: 3, internal: 1 };

export const SPAN_STATUS_ERROR = 2;
