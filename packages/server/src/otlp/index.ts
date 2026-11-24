export { DEFAULT_OTLP_LIMITS } from "./libs/codec/constants";
export { decodeOtlpBody } from "./libs/codec/decode-otlp-body";
export { encodePartialSuccess } from "./libs/codec/encode-partial-success";
export { getOtlpEncoding } from "./libs/codec/get-otlp-encoding";
export { MalformedOtlpBodyError } from "./libs/codec/malformed-otlp-body";
export { OversizedOtlpBodyError } from "./libs/codec/oversized-otlp-body";
export type { OtlpLimits } from "./libs/codec/types";
export { UnsupportedOtlpEncodingError } from "./libs/codec/unsupported-otlp-encoding";
export { enrichErrors } from "./libs/enrichment/enrich-errors";
export { isCrawler } from "./libs/enrichment/is-crawler";
export { parseUserAgent } from "./libs/enrichment/parse-user-agent";
export type { RequestContext } from "./libs/enrichment/types";
export { severityFloors } from "./libs/normalizer/constants";
export { createCulprit } from "./libs/normalizer/create-culprit";
export { createFingerprint } from "./libs/normalizer/create-fingerprint";
export type { NormalizedError } from "./libs/normalizer/extract-error";
export { type NormalizedLog, normalizeLogs } from "./libs/normalizer/normalize-logs";
export { type NormalizedSpan, normalizeTraces } from "./libs/normalizer/normalize-traces";
export { readErrorFrames } from "./libs/normalizer/read-error-frames";
export type { NormalizeOptions } from "./libs/normalizer/types";
export { sanitizeDbQuery } from "./libs/spans";
export {
  type ErrorEvent,
  errorEvent,
  errorLevelSchema,
  type LogEvent,
  logEvent,
  platformSchema,
  type Span,
  span,
  type SpanKind,
} from "./models";
export type {
  IAnyValue,
  IExportLogsServiceRequest,
  IExportTraceServiceRequest,
  IKeyValue,
  ILogRecord,
  ISpan,
} from "./wire";
