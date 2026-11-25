import type { Severity, SpanStatus } from "@openperf/shared";
import { SeverityNumber, SpanStatusCode } from "@opentelemetry/api";

import type { SpanKind } from "../../models";

export const severityFloors: Record<Severity, number> = {
  trace: SeverityNumber.TRACE,
  debug: SeverityNumber.DEBUG,
  info: SeverityNumber.INFO,
  warn: SeverityNumber.WARN,
  error: SeverityNumber.ERROR,
  fatal: SeverityNumber.FATAL,
};

export const spanKindsByCode: readonly SpanKind[] = [
  "internal",
  "internal",
  "server",
  "client",
  "producer",
  "consumer",
];

export const spanStatusesByCode: Record<number, SpanStatus> = {
  [SpanStatusCode.UNSET]: "unset",
  [SpanStatusCode.OK]: "ok",
  [SpanStatusCode.ERROR]: "error",
};

export const REPORT_OPS = new Set(["web.vitals", "browser.exception"]);

export const BROWSER_TRANSACTION_OPS = new Set(["pageload", "navigation"]);

export const DOCUMENT_LOAD_SPAN_NAME = "documentLoad";

export const BREADCRUMB_LIMIT = 100;

export const BREADCRUMB_MESSAGE_MAX_LENGTH = 1000;

export const ERROR_TYPE_MAX_LENGTH = 256;

export const ERROR_MESSAGE_MAX_LENGTH = 8192;

export const STACK_CAUSE_LIMIT = 5;

export const STACK_LINE_LIMIT = 40_000;

export const STACK_HEAD_LINES = 50;

export const STACK_TAIL_LINES = 200;

export const FINGERPRINT_FRAME_LIMIT = 5;

export const NOISE_MESSAGE_PATTERNS: readonly RegExp[] = [
  /^Script error\.?$/u,
  /^Javascript error: Script error\.? on line 0$/u,
  /^ResizeObserver loop (?:completed with undelivered notifications|limit exceeded)\.?$/u,
  /^Cannot redefine property: (?:googletag|solana|ethereum)$/u,
  /^can't redefine non-configurable property "(?:solana|ethereum)"$/u,
  /^Can't find variable: (?:gmo|_AutofillCallbackHandler)$/u,
  /^undefined is not an object \(evaluating 'a\.[A-Z]'\)$/u,
  /^null is not an object \(evaluating 'elt\.parentNode'\)$/u,
  /^Java exception was raised during method invocation$/u,
  /^Java object is gone$/u,
  /vv\(\)\.getRestrictions is not a function/u,
  /Object Not Found Matching Id:\d+, MethodName:simulateEvent/u,
  /plugin\.setSuspendState is not a function/u,
  /Extension context invalidated/u,
  /can't access dead object/u,
  /top\.GLOBALS/u,
  /_gCrWeb/u,
  /webkit-masked-url:/u,
];

export const TIMESTAMP_MAX_AGE_NANOS = 7n * 86_400n * 1_000_000_000n;

export const TIMESTAMP_MAX_AHEAD_NANOS = 600n * 1_000_000_000n;

export const ISO_PREFIX_CACHE_LIMIT = 512;

export const ATTRIBUTE_MAX_COUNT = 128;

export const ATTRIBUTE_KEY_MAX_LENGTH = 256;

export const ATTRIBUTE_VALUE_MAX_LENGTH = 32_768;

export const LOG_BODY_MAX_LENGTH = 32_768;

export const CACHE_SYSTEMS = new Set(["redis", "memcached", "valkey"]);

export const CACHE_READ_COMMANDS = new Set(["GET", "MGET", "HGET", "HMGET", "HGETALL", "GETEX"]);

export const CACHE_WRITE_COMMANDS = new Set(["SET", "SETEX", "SETNX", "MSET", "HSET", "HMSET"]);

export const CACHE_REMOVE_COMMANDS = new Set(["DEL", "UNLINK", "HDEL", "EXPIRE"]);

export const GEN_AI_ATTR = {
  operationName: "gen_ai.operation.name",
  requestModel: "gen_ai.request.model",
} as const;
