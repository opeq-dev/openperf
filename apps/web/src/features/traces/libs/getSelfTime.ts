import type { Span } from "@/libs/api";
import { convertNsToMs } from "@/libs/format";

interface GetSelfTimeParams {
  span: Pick<Span, "durationNs" | "endTime" | "spanId" | "startTime">;
  spans: readonly Pick<Span, "endTime" | "parentSpanId" | "startTime">[];
}

export const getSelfTime = ({ span, spans }: GetSelfTimeParams) => {
  const start = Date.parse(span.startTime);
  const end = Date.parse(span.endTime);
  const children = spans
    .filter((child) => child.parentSpanId === span.spanId)
    .map((child) => ({
      start: Math.max(Date.parse(child.startTime), start),
      end: Math.min(Date.parse(child.endTime), end),
    }))
    .toSorted((left, right) => left.start - right.start);

  const covered = children
    .map((child, index) => ({
      start: Math.max(child.start, ...children.slice(0, index).map((previous) => previous.end)),
      end: child.end,
    }))
    .reduce((sum, child) => sum + Math.max(child.end - child.start, 0), 0);

  return Math.max(convertNsToMs(span.durationNs) - covered, 0);
};
