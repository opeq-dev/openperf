import { mapify } from "radashi";

interface SegmentSpan {
  isTransaction: boolean;
  op: string;
  parentSpanId: null | string;
  segmentId: string;
  segmentOp: string;
  segmentTransaction: string;
  spanId: string;
  traceId: string;
  transaction: string;
}

const toKey = (traceId: string, spanId: string) => `${traceId}:${spanId}`;

export const assignSegmentIds = (spans: readonly SegmentSpan[]) => {
  const byKey = mapify(spans, (span) => toKey(span.traceId, span.spanId));
  const resolved = new Map<string, null | SegmentSpan>();

  const resolve = (start: SegmentSpan) => {
    const path = new Set<string>();
    let current: SegmentSpan | undefined = start;
    let segment: null | SegmentSpan = null;

    while (current) {
      const key = toKey(current.traceId, current.spanId);
      const known = resolved.get(key);

      if (known !== undefined || path.has(key)) {
        segment = known ?? null;
        break;
      }

      path.add(key);

      if (current.isTransaction) {
        segment = current;
        break;
      }

      current =
        current.parentSpanId === null
          ? undefined
          : byKey.get(toKey(current.traceId, current.parentSpanId));
    }

    path.forEach((key) => resolved.set(key, segment));
    return segment;
  };

  spans.forEach((span) => {
    const segment = resolve(span);
    span.segmentId = segment?.spanId ?? "";
    span.segmentTransaction = segment?.transaction ?? "";
    span.segmentOp = segment?.op ?? "";
  });
};
