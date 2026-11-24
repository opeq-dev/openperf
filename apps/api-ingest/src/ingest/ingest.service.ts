import { ERROR_INTAKE_TABLE, type IngestPipeline, type TableHandle } from "@openperf/server/ingest";
import { assignLogContext, logger } from "@openperf/server/logging";
import { serializeLog } from "@openperf/server/logs";
import {
  decodeOtlpBody,
  enrichErrors,
  type ErrorEvent,
  type LogEvent,
  type NormalizedError,
  type NormalizedLog,
  type NormalizedSpan,
  normalizeLogs,
  normalizeTraces,
  type OtlpLimits,
  type RequestContext,
  type Span,
} from "@openperf/server/otlp";
import {
  REPLAY_SEGMENTS_TABLE,
  type ReplaySegment,
  serializeReplaySegment,
  storeReplaySegment,
} from "@openperf/server/replays";
import { serializeSpan } from "@openperf/server/traces";
import type { InboundFilter } from "@openperf/shared";
import type { S3Client } from "bun";

import type { ErrorDeduplicator } from "../idempotency/error-deduplicator";

const traceLog = logger.child({ module: "trace-ingest" });

const logLog = logger.child({ module: "log-ingest" });

interface IngestServiceParams {
  errorDeduplicator: Pick<ErrorDeduplicator, "claim" | "release">;
  limits: OtlpLimits;
  pipeline: Pick<IngestPipeline, "append" | "register" | "registerUndrained">;
}

interface OtlpPayload {
  body: Uint8Array;
  contentType: string;
  context: RequestContext;
  filteredQueryParams: null | readonly string[];
  inboundFilters: readonly InboundFilter[];
  projectId: string;
}

interface PersistParams {
  context: RequestContext;
  errors: NormalizedError[];
  logs: NormalizedLog[];
  projectId: string;
  spans: NormalizedSpan[];
}

interface ReplayPayload {
  body: Uint8Array<ArrayBuffer>;
  context: RequestContext;
  filteredQueryParams: null | readonly string[];
  projectId: string;
  storage: Pick<S3Client, "write">;
}

export class IngestService {
  private readonly logs: TableHandle<LogEvent>;
  private readonly errors: TableHandle<ErrorEvent>;
  private readonly replaySegments: TableHandle<ReplaySegment>;
  private readonly spans: TableHandle<Span>;

  constructor(private readonly params: IngestServiceParams) {
    this.logs = params.pipeline.register("logs", serializeLog);
    this.errors = params.pipeline.registerUndrained(
      ERROR_INTAKE_TABLE,
      (error: ErrorEvent) => error,
    );
    this.replaySegments = params.pipeline.register(REPLAY_SEGMENTS_TABLE, serializeReplaySegment);
    this.spans = params.pipeline.register("spans", serializeSpan);
  }

  private async persist({ projectId, context, logs, errors, spans }: PersistParams) {
    const claimed = await this.params.errorDeduplicator.claim({ errors, projectId });

    try {
      await this.params.pipeline.append({
        projectId,
        batches: [
          this.logs.batch(logs.map((log) => ({ ...log, projectId }))),
          this.spans.batch(spans.map((span) => ({ ...span, projectId }))),
          this.errors.batch(
            enrichErrors({ errors: claimed.errors, context }).map((error) =>
              Object.assign({}, error, { projectId }),
            ),
          ),
        ],
      });
    } catch (failure) {
      await this.params.errorDeduplicator.release(claimed.keys);
      throw failure;
    }
  }

  async ingestLogs({
    projectId,
    filteredQueryParams,
    inboundFilters,
    body,
    contentType,
    context,
  }: OtlpPayload) {
    const document = decodeOtlpBody({
      body,
      contentType,
      limits: this.params.limits,
      signal: "logs",
    });
    const { logs, errors, rejectedLogRecords, noiseErrors } = normalizeLogs(document, {
      filteredQueryParams,
      inboundFilters,
    });

    if (noiseErrors > 0) {
      assignLogContext({ noiseErrors });
    }

    if (rejectedLogRecords > 0) {
      logLog.warn(
        { projectId, rejectedLogRecords },
        "Rejected log records dated outside the accepted time window",
      );
    }

    await this.persist({ projectId, context, logs, errors, spans: [] });

    return { rejectedLogRecords };
  }

  async ingestReplay({ projectId, ...segment }: ReplayPayload) {
    await this.params.pipeline.append({
      projectId,
      batches: [
        this.replaySegments.batch([
          await storeReplaySegment({ ...segment, nowMs: Date.now(), projectId }),
        ]),
      ],
    });
  }

  async ingestTraces({
    projectId,
    filteredQueryParams,
    inboundFilters,
    body,
    contentType,
    context,
  }: OtlpPayload) {
    const document = decodeOtlpBody({
      body,
      contentType,
      limits: this.params.limits,
      signal: "traces",
    });
    const { spans, errors, rejectedSpans, noiseErrors } = normalizeTraces(document, {
      filteredQueryParams,
      inboundFilters,
    });

    if (noiseErrors > 0) {
      assignLogContext({ noiseErrors });
    }

    if (rejectedSpans > 0) {
      traceLog.warn(
        { projectId, rejectedSpans },
        "Rejected spans without a valid id or dated outside the accepted time window",
      );
    }

    await this.persist({
      projectId,
      context,
      logs: [],
      errors,
      spans,
    });

    return { rejectedSpans };
  }
}
