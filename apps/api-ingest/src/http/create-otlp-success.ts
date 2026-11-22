import { encodePartialSuccess, getOtlpEncoding } from "@openperf/server/otlp";

import { getCorsHeaders } from "./get-cors-headers";

interface CreateOtlpSuccessParams {
  rejected?: number;
  request: Request;
  signal: "logs" | "traces";
}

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
  const { key, errorMessage } = REJECTIONS[signal];

  if (getOtlpEncoding(contentType) === "protobuf") {
    return new Response(
      rejected > 0 ? encodePartialSuccess({ rejected, errorMessage }) : new Uint8Array(0),
      {
        status: 200,
        headers: { "content-type": "application/x-protobuf", ...getCorsHeaders(request) },
      },
    );
  }

  return new Response(
    JSON.stringify(rejected > 0 ? { partialSuccess: { [key]: rejected, errorMessage } } : {}),
    {
      status: 200,
      headers: { "content-type": "application/json", ...getCorsHeaders(request) },
    },
  );
};
