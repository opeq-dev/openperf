import type { Span, TraceError } from "@/libs/api";
import { convertNsToMs } from "@/libs/format";

import type { WaterfallRowData } from "./types";

interface ToWaterfallRowsParams {
  errors: readonly Pick<TraceError, "spanId">[];
  spans: Span[];
  startTime: string;
}

export const toWaterfallRows = (trace: ToWaterfallRowsParams): WaterfallRowData[] => {
  const traceStart = Date.parse(trace.startTime);
  const ids = new Set(trace.spans.map((span) => span.spanId));
  const errorSpanIds = new Set(trace.errors.flatMap((error) => error.spanId ?? []));
  const byStart = trace.spans.toSorted(
    (left, right) => Date.parse(left.startTime) - Date.parse(right.startTime),
  );

  const visit = (span: Span, depth: number): WaterfallRowData[] => {
    const children = byStart.filter((child) => child.parentSpanId === span.spanId);

    return [
      {
        depth,
        duration: convertNsToMs(span.durationNs),
        failed: span.status === "error" || errorSpanIds.has(span.spanId),
        hasChildren: children.length > 0,
        id: span.spanId,
        name: span.name,
        op: span.op,
        parentId: depth === 0 ? null : span.parentSpanId,
        projectId: span.projectId,
        start: Date.parse(span.startTime) - traceStart,
      },
      ...children.flatMap((child) => visit(child, depth + 1)),
    ];
  };

  return byStart
    .filter((span) => span.parentSpanId === null || !ids.has(span.parentSpanId))
    .flatMap((span) => visit(span, 0));
};
