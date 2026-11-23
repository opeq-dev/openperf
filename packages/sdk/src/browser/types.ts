import type { Attributes, BreadcrumbRecord, InitOptions } from "../core";
import type { ReplayOptions } from "./libs/replay";

export interface BrowserInitOptions extends ErrorCaptureOptions, InitOptions {
  /** What session replays hide. Text, inputs and media are hidden unless turned off here. */
  replay?: ReplayOptions;
  /**
   * Share of sessions that record a replay only once an error happens, from `0` to `1`. Such a
   * replay starts up to two minutes before the error.
   *
   * @default 0
   */
  replaysOnErrorSampleRate?: number;
  /**
   * Share of sessions recorded as a replay from their first page, from `0` to `1`. A session ends
   * after 30 minutes without activity or after an hour.
   *
   * @default 0
   */
  replaysSessionSampleRate?: number;
  /**
   * URLs whose requests get a `traceparent` header. A string matches a URL that contains it, a
   * `RegExp` a URL it matches. Without it, only same-origin requests get one.
   */
  tracePropagationTargets?: TracePropagationTarget[];
}

export interface CapturedError {
  /** The value that was thrown or passed to `captureException`. */
  error: unknown;
  message: string | undefined;
  stack: string | undefined;
  type: string | undefined;
}

export interface ErrorCaptureOptions {
  /**
   * Called before an error is sent, after `ignoreErrors` and `denyUrls`. Return the error, with a
   * changed `message`, `type` or `stack` if needed, or `null` to drop it. An error is sent
   * unchanged when the callback throws.
   */
  beforeSend?: (error: CapturedError) => CapturedError | null;
  /**
   * Drops errors whose top stack frame is in a matching file. A string matches a URL that contains
   * it, a `RegExp` a URL it matches.
   */
  denyUrls?: TextPattern[];
  /**
   * Drops errors with a matching message. A string matches a message that contains it, a `RegExp`
   * a message it matches. Both also run against `Type: message`.
   */
  ignoreErrors?: TextPattern[];
}

export type FetchLike = (url: string, init: TransportRequest) => Promise<Response>;

export interface LogRecord {
  attributes: Attributes;
  body: string;
  breadcrumbs: BreadcrumbRecord[];
  severityNumber: number;
  spanId: string | undefined;
  timeMs: number;
  traceId: string | undefined;
}

export interface SpanEventRecord {
  attributes: Attributes;
  name: string;
  timeMs: number;
}

export type SpanKind = "client" | "internal";

export interface SpanRecord {
  attributes: Attributes;
  endTimeMs: number;
  events: SpanEventRecord[];
  failed: boolean;
  kind: SpanKind;
  name: string;
  parentSpanId: string | undefined;
  spanId: string;
  startTimeMs: number;
  traceId: string;
}

export type TextPattern = RegExp | string;

export type TracePropagationTarget = RegExp | string;

export interface TransportRequest {
  body: Blob;
  headers: Record<string, string>;
  keepalive: boolean;
  method: "POST";
}
