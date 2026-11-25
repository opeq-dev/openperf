import { encodePartialSuccess, getOtlpEncoding } from "@openperf/server/otlp";

import { getCorsHeaders } from "./get-cors-headers";

interface CreateOtlpSuccessParams {
  rejected?: number;
  request: Request;
  signal: "logs" | "traces";
}

const EMPTY_PROTOBUF = new Uint8Array(0);

const EMPTY_JSON = "{}";

const PROTOBUF_HEADERS = { "content-type": "application/x-protobuf" } as const;

const JSON_HEADERS = { "content-type": "application/json" } as const;

const REJECTIONS = {
  logs: {
    key: "rejectedLogRecords",
    errorMessage: "Log records dated outside the accepted time window were rejected",
  },
  traces: {
    key: "rejectedSpans",
    errorMessage:
      "Spans without a valid trace or span id, or dated outside the accepted time window, were rejected",
  },
} as const;

export const createOtlpSuccess = ({
  request,
  signal,
  rejected = 0,
}: CreateOtlpSuccessParams): Response => {
  const contentType = request.headers.get("content-type") ?? "application/json";
  const hasOrigin = request.headers.has("origin");
  const { key, errorMessage } = REJECTIONS[signal];

  if (getOtlpEncoding(contentType) === "protobuf") {
    return new Response(
      rejected > 0 ? encodePartialSuccess({ rejected, errorMessage }) : EMPTY_PROTOBUF,
      {
        status: 200,
        headers: hasOrigin ? { ...PROTOBUF_HEADERS, ...getCorsHeaders(request) } : PROTOBUF_HEADERS,
      },
    );
  }

  return new Response(
    rejected > 0
      ? JSON.stringify({ partialSuccess: { [key]: rejected, errorMessage } })
      : EMPTY_JSON,
    {
      status: 200,
      headers: hasOrigin ? { ...JSON_HEADERS, ...getCorsHeaders(request) } : JSON_HEADERS,
    },
  );
};
