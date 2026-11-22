import type { Span } from "@/libs/api";

interface ServiceSegment {
  duration: number;
  id: string;
  service: string;
}

export const getServiceSegments = (spans: readonly Span[]): ServiceSegment[] => {
  const root = spans.find((span) => span.isRoot) ?? spans[0];

  if (!root) {
    return [];
  }

  const rootStart = Date.parse(root.startTime);
  const rootEnd = Date.parse(root.endTime);
  const services = new Map(spans.map((span) => [span.spanId, span.serviceName]));
  const boundaries = spans
    .filter(
      (span) =>
        span.serviceName !== root.serviceName &&
        services.get(span.parentSpanId ?? "") === root.serviceName,
    )
    .toSorted((left, right) => Date.parse(left.startTime) - Date.parse(right.startTime));

  const calls = boundaries
    .map((span, index) => ({
      service: span.serviceName,
      start: Math.max(
        Date.parse(span.startTime),
        Date.parse(boundaries[index - 1]?.endTime ?? root.startTime),
      ),
      end: Math.min(Date.parse(span.endTime), rootEnd),
    }))
    .filter((call) => call.end > call.start);

  const gaps = [rootStart, ...calls.map((call) => call.end)].map((start, index) => ({
    service: root.serviceName,
    start,
    end: calls[index]?.start ?? rootEnd,
  }));

  return [...gaps, ...calls]
    .filter((interval) => interval.end > interval.start)
    .toSorted((left, right) => left.start - right.start)
    .map((interval) => ({
      id: `${interval.service}:${interval.start}`,
      service: interval.service,
      duration: interval.end - interval.start,
    }));
};
