import {
  ATTR_DEPLOYMENT_ENVIRONMENT_NAME,
  ATTR_EXCEPTION_MESSAGE,
  ATTR_EXCEPTION_TYPE,
  ATTR_SERVICE_VERSION,
  ATTR_SESSION_ID,
  ATTR_TELEMETRY_SDK_LANGUAGE,
  ATTR_URL_PATH,
  OPENPERF_ATTR,
  TELEMETRY_SDK_LANGUAGE_VALUE_WEBJS,
} from "@openperf/shared/attributes";
import { REPLAY_INGEST_PATH } from "@openperf/shared/replays";

import {
  type Attributes,
  type Breadcrumb,
  buildExceptionAttributes,
  type CaptureContext,
  type Client,
  compactAttributes,
  type Primitive,
  type ResolvedOptions,
  runInSpan,
  Scope,
  type Span,
  type StartSpanOptions,
  type User,
} from "../../../core";
import { SEVERITY_NUMBER_ERROR, SEVERITY_NUMBER_FATAL } from "../../constants";
import type { ErrorCaptureOptions, FetchLike, LogRecord, SpanKind, SpanRecord } from "../../types";
import { ErrorLimiter, memoizeBeforeSend, prepareException } from "../errors";
import { encodeLogs, encodeTraces, toOtlpAttributes } from "../otlp";
import { type Replay, type ReplayContext, ReplayTransport } from "../replay";
import { BrowserSpan } from "../spans";
import { getNowMs } from "../time";
import { Transaction } from "../transactions";
import { KeepaliveBudget, SendPause, Transport } from "../transport";

export interface BrowserClientParams {
  errorCapture: ErrorCaptureOptions;
  fetch: FetchLike;
  options: ResolvedOptions;
  sessionId: string | undefined;
}

export interface CreateSpanParams {
  attributes: Attributes;
  kind: SpanKind;
  name: string;
  parent: BrowserSpan | undefined;
  startTimeMs: number;
}

export interface StartTransactionParams {
  attributes: Attributes;
  name: string;
  startTimeMs: number;
}

export class BrowserClient implements Client {
  private activeSpan: BrowserSpan | undefined;
  private readonly errors = new ErrorLimiter();
  private readonly errorCapture: ErrorCaptureOptions;
  private readonly logs: Transport<LogRecord>;
  private replay: Replay | undefined;
  private readonly scope = new Scope();
  private readonly sessionAttributes: Attributes;
  private readonly traces: Transport<SpanRecord>;
  private transaction: Transaction | undefined;
  readonly replayTransport: ReplayTransport;

  constructor(private readonly params: BrowserClientParams) {
    const resource = toOtlpAttributes(
      compactAttributes({
        [ATTR_DEPLOYMENT_ENVIRONMENT_NAME]: params.options.environment,
        [ATTR_SERVICE_VERSION]: params.options.release,
        [ATTR_TELEMETRY_SDK_LANGUAGE]: TELEMETRY_SDK_LANGUAGE_VALUE_WEBJS,
      }),
    );
    const keepaliveBudget = new KeepaliveBudget();
    const pause = new SendPause();

    this.errorCapture = {
      ...params.errorCapture,
      ...(params.errorCapture.beforeSend && {
        beforeSend: memoizeBeforeSend(params.errorCapture.beforeSend),
      }),
    };

    this.logs = new Transport({
      encode: (logs) => encodeLogs({ logs, resource }),
      fetch: params.fetch,
      keepaliveBudget,
      pause,
      token: params.options.token,
      url: `${params.options.endpoint}/v1/logs`,
    });
    this.traces = new Transport({
      encode: (spans) => encodeTraces({ resource, spans }),
      fetch: params.fetch,
      keepaliveBudget,
      pause,
      token: params.options.token,
      url: `${params.options.endpoint}/v1/traces`,
    });
    this.replayTransport = new ReplayTransport({
      fetch: params.fetch,
      keepaliveBudget,
      pause: new SendPause(),
      token: params.options.token,
      url: `${params.options.endpoint}${REPLAY_INGEST_PATH}`,
    });
    this.sessionAttributes = compactAttributes({ [ATTR_SESSION_ID]: params.sessionId });
  }

  private buildException(error: unknown, captureContext: CaptureContext): Attributes | null {
    return prepareException({
      error,
      exception: buildExceptionAttributes({ error, ...captureContext }),
      errorCapture: this.errorCapture,
    });
  }

  addBreadcrumb(breadcrumb: Breadcrumb): void {
    this.scope.addBreadcrumb(breadcrumb);
    this.replay?.addBreadcrumb({
      category: breadcrumb.category,
      data: breadcrumb.data ?? {},
      level: breadcrumb.level ?? "info",
      message: breadcrumb.message ?? "",
    });
  }

  attachReplay(replay: Replay): void {
    this.replay = replay;
  }

  captureException(error: unknown, captureContext: CaptureContext): void {
    const exception = this.buildException(error, captureContext);

    if (!exception || !this.errors.admit(exception)) {
      return;
    }

    const attributes: Attributes = {
      ...this.scope.getAttributes(),
      ...this.sessionAttributes,
      [ATTR_URL_PATH]: location.pathname,
      ...exception,
    };
    const span = this.getActiveSpan();

    this.replay?.captureError({
      message: String(attributes[ATTR_EXCEPTION_MESSAGE] ?? "Error"),
      type: String(attributes[ATTR_EXCEPTION_TYPE] ?? "Error"),
    });

    this.logs.add({
      attributes,
      body: String(attributes[ATTR_EXCEPTION_MESSAGE] ?? "Error"),
      breadcrumbs: this.scope.getBreadcrumbs(),
      severityNumber:
        captureContext.handled === false ? SEVERITY_NUMBER_FATAL : SEVERITY_NUMBER_ERROR,
      spanId: span?.spanId,
      timeMs: getNowMs(),
      traceId: span?.traceId,
    });
  }

  createSpan({ attributes, kind, name, parent, startTimeMs }: CreateSpanParams): BrowserSpan {
    return new BrowserSpan({
      attributes,
      kind,
      name,
      onEnd: (record) => {
        this.traces.add({
          ...record,
          attributes: {
            ...this.scope.getAttributes(),
            ...this.sessionAttributes,
            ...record.attributes,
          },
        });
      },
      parent,
      sampleRate: this.params.options.tracesSampleRate,
      startTimeMs,
    });
  }

  async flush(): Promise<void> {
    await Promise.all([this.logs.flush(), this.traces.flush(), this.replay?.flush(false)]);
  }

  flushOnPageHide(): void {
    this.transaction?.cancel();
    void Promise.all([this.logs.flush(), this.traces.flush(), this.replay?.flush(true)]);
  }

  getActiveSpan(): BrowserSpan | undefined {
    return this.activeSpan ?? this.transaction?.span;
  }

  getReplayContext(): ReplayContext {
    return {
      environment: this.params.options.environment,
      release: this.params.options.release,
      user: this.scope.getUser(),
    };
  }

  getTransactionStartMs(): number | undefined {
    return this.transaction?.span.startTimeMs;
  }

  setTag(key: string, value: Primitive): void {
    this.scope.setTag(key, value);
  }

  setUser(user: null | User): void {
    this.scope.setUser(user);
  }

  moveTransaction(path: string): boolean {
    if (!this.transaction) {
      return false;
    }

    this.transaction.span.setAttribute(ATTR_URL_PATH, path);
    this.transaction.span.updateName(path);
    return true;
  }

  startActivity(timeoutMs?: number): (timeMs?: number) => void {
    return this.transaction?.startActivity(timeoutMs) ?? (() => undefined);
  }

  startSpan<T>(options: StartSpanOptions, callback: (span: Span) => PromiseLike<T>): Promise<T>;
  startSpan<T>(options: StartSpanOptions, callback: (span: Span) => T): T;
  startSpan(
    { attributes, name, op }: StartSpanOptions,
    callback: (span: Span) => unknown,
  ): unknown {
    const previous = this.activeSpan;
    const span = this.createSpan({
      attributes: compactAttributes({ ...attributes, [OPENPERF_ATTR.op]: op }),
      kind: "internal",
      name,
      parent: this.getActiveSpan(),
      startTimeMs: getNowMs(),
    });
    const done = this.startActivity();

    return runInSpan({
      callback: () => {
        this.activeSpan = span;

        try {
          return callback(span);
        } finally {
          this.activeSpan = previous;
        }
      },
      end: () => {
        span.end();
        done();
      },
      fail: (error) => {
        span.fail(this.buildException(error, {}));
        done();
      },
    });
  }

  startTransaction({ attributes, name, startTimeMs }: StartTransactionParams): Transaction {
    this.transaction?.end();

    const transaction: Transaction = new Transaction({
      onEnd: () => {
        if (this.transaction === transaction) {
          this.transaction = undefined;
        }
      },
      span: this.createSpan({ attributes, kind: "internal", name, parent: undefined, startTimeMs }),
    });
    this.transaction = transaction;
    return transaction;
  }
}
