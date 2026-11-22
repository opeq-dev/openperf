import {
  type IExportLogsServiceRequest,
  type IExportTraceServiceRequest,
  type ILogRecord,
  severityFloors,
} from "@openperf/server/otlp";
import { group } from "radashi";

import type { LogDraft, SpanDraft } from "../types";
import { SDK_SCOPE } from "./constants";
import { toKeyValues } from "./to-key-values";
import { toOtlpSpan } from "./to-otlp-span";
import { toUnixNanos } from "./to-unix-nanos";

interface BuildOtlpBatchParams {
  logs: readonly LogDraft[];
  spans: readonly SpanDraft[];
}

const toOtlpLogRecord = (draft: LogDraft): ILogRecord => ({
  timeUnixNano: toUnixNanos(draft.timestampMs),
  observedTimeUnixNano: toUnixNanos(draft.observedMs),
  severityNumber: severityFloors[draft.severity],
  severityText: draft.severity.toUpperCase(),
  body: { stringValue: draft.body },
  attributes: toKeyValues(draft.attributes),
  droppedAttributesCount: 0,
  ...(draft.traceId ? { traceId: draft.traceId } : {}),
  ...(draft.spanId ? { spanId: draft.spanId } : {}),
});

const toResourceKey = (resource: Record<string, string>) =>
  JSON.stringify(Object.entries(resource).toSorted(([left], [right]) => left.localeCompare(right)));

const toResource = (resource: Record<string, string>) => ({
  attributes: toKeyValues(resource),
  droppedAttributesCount: 0,
});

export const buildOtlpBatch = (
  params: BuildOtlpBatchParams,
): { logs: IExportLogsServiceRequest; traces: IExportTraceServiceRequest } => ({
  traces: {
    resourceSpans: Object.values(
      group(params.spans, (span) => toResourceKey(span.resource.attributes)),
    ).map((spans = []) => ({
      resource: toResource(spans[0]?.resource.attributes ?? {}),
      scopeSpans: [{ scope: { name: SDK_SCOPE }, spans: spans.map((span) => toOtlpSpan(span)) }],
    })),
  },
  logs: {
    resourceLogs: Object.values(
      group(params.logs, (log) => toResourceKey(log.resource.attributes)),
    ).map((logs = []) => ({
      resource: toResource(logs[0]?.resource.attributes ?? {}),
      scopeLogs: Object.values(group(logs, (log) => log.scope)).map((scoped = []) => ({
        scope: { name: scoped[0]?.scope ?? SDK_SCOPE },
        logRecords: scoped.map((log) => toOtlpLogRecord(log)),
      })),
    })),
  },
});
