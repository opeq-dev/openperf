import { LARGE_TRACE_CHUNK_SPANS, LARGE_TRACE_NAME, RUN_ATTRIBUTE } from "../../constants";

const FAN_OUT = 10;

const toHex = (bytes: number) =>
  Buffer.from(crypto.getRandomValues(new Uint8Array(bytes))).toString("hex");

const toText = (value: string) => ({ stringValue: value });

interface BuildLargeTraceParams {
  endMs: number;
  runId: string;
  spanCount: number;
}

export const buildLargeTrace = ({ endMs, runId, spanCount }: BuildLargeTraceParams) => {
  const traceId = toHex(16);
  const spanIds = Array.from({ length: spanCount }, () => toHex(8));

  const spans = spanIds.map((spanId, index) =>
    index === 0
      ? {
          traceId,
          spanId,
          name: LARGE_TRACE_NAME,
          kind: 2,
          startTimeUnixNano: `${endMs - 1000}000000`,
          endTimeUnixNano: `${endMs}000000`,
          status: { code: 0 },
        }
      : {
          traceId,
          spanId,
          parentSpanId: spanIds[Math.floor((index - 1) / FAN_OUT)],
          name: "SELECT orders",
          kind: 3,
          startTimeUnixNano: `${endMs - 5}000000`,
          endTimeUnixNano: `${endMs}000000`,
          status: { code: 0 },
          attributes: [
            { key: "db.system.name", value: toText("postgresql") },
            {
              key: "db.query.text",
              value: toText(`SELECT id, total, status FROM orders WHERE customer_id = ${index}`),
            },
          ],
        },
  );

  return Array.from({ length: Math.ceil(spanCount / LARGE_TRACE_CHUNK_SPANS) }, (_, chunk) => ({
    resourceSpans: [
      {
        resource: {
          attributes: [
            { key: "service.name", value: toText("load") },
            { key: "deployment.environment.name", value: toText("load") },
            { key: RUN_ATTRIBUTE, value: toText(runId) },
          ],
        },
        scopeSpans: [
          {
            scope: { name: "load" },
            spans: spans.slice(
              chunk * LARGE_TRACE_CHUNK_SPANS,
              (chunk + 1) * LARGE_TRACE_CHUNK_SPANS,
            ),
          },
        ],
      },
    ],
  }));
};
