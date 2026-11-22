import type { Span } from "@/libs/api";

interface ProjectSegment extends Pick<Span, "platform" | "projectId"> {
  duration: number;
  id: string;
  source: string;
}

export const getProjectSegments = (spans: readonly Span[]): ProjectSegment[] => {
  const root = spans.find((span) => span.isRoot) ?? spans[0];

  if (!root) {
    return [];
  }

  const rootStart = Date.parse(root.startTime);
  const rootEnd = Date.parse(root.endTime);
  const sources = new Map(spans.map((span) => [span.spanId, `${span.projectId}:${span.platform}`]));
  const rootSource = sources.get(root.spanId);
  const boundaries = spans
    .filter(
      (span) =>
        sources.get(span.spanId) !== rootSource &&
        sources.get(span.parentSpanId ?? "") === rootSource,
    )
    .toSorted((left, right) => Date.parse(left.startTime) - Date.parse(right.startTime));

  const calls = boundaries
    .map((span, index) => ({
      span,
      start: Math.max(
        Date.parse(span.startTime),
        Date.parse(boundaries[index - 1]?.endTime ?? root.startTime),
      ),
      end: Math.min(Date.parse(span.endTime), rootEnd),
    }))
    .filter((call) => call.end > call.start);

  const gaps = [rootStart, ...calls.map((call) => call.end)].map((start, index) => ({
    span: root,
    start,
    end: calls[index]?.start ?? rootEnd,
  }));

  return [...gaps, ...calls]
    .filter((interval) => interval.end > interval.start)
    .toSorted((left, right) => left.start - right.start)
    .map((interval) => ({
      id: `${sources.get(interval.span.spanId)}:${interval.start}`,
      source: `${sources.get(interval.span.spanId)}`,
      projectId: interval.span.projectId,
      platform: interval.span.platform,
      duration: interval.end - interval.start,
    }));
};
