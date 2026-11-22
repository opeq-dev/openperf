import type { ISpan, SpanKind } from "@openperf/server/otlp";
import { SpanStatusCode } from "@opentelemetry/api";

import type { SpanDraft } from "../types";
import { toKeyValues } from "./to-key-values";
import { toUnixNanos } from "./to-unix-nanos";

const kindCodes: Record<SpanKind, number> = {
  internal: 1,
  server: 2,
  client: 3,
  producer: 4,
  consumer: 5,
};

const statusCodes: Record<SpanDraft["status"], SpanStatusCode> = {
  unset: SpanStatusCode.UNSET,
  ok: SpanStatusCode.OK,
  error: SpanStatusCode.ERROR,
};

export const toOtlpSpan = (draft: SpanDraft): ISpan => ({
  traceId: draft.traceId,
  spanId: draft.spanId,
  ...(draft.parentSpanId ? { parentSpanId: draft.parentSpanId } : {}),
  name: draft.name,
  kind: kindCodes[draft.kind],
  startTimeUnixNano: toUnixNanos(draft.startMs),
  endTimeUnixNano: toUnixNanos(draft.endMs),
  attributes: toKeyValues(draft.attributes),
  droppedAttributesCount: 0,
  events: draft.events.map((event) => ({
    name: event.name,
    timeUnixNano: toUnixNanos(event.atMs),
    attributes: toKeyValues(event.attributes),
    droppedAttributesCount: 0,
  })),
  droppedEventsCount: 0,
  links: [],
  droppedLinksCount: 0,
  status: {
    code: statusCodes[draft.status],
    ...(draft.statusMessage ? { message: draft.statusMessage } : {}),
  },
});
