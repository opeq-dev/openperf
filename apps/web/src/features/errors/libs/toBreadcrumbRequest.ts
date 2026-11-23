import type { BreadcrumbRequest } from "./types";

interface ToBreadcrumbRequestParams {
  category: string;
  data: Record<string, unknown>;
}

const readNumber = (value: unknown): null | number => {
  return (typeof value === "number" || typeof value === "string") &&
    value !== "" &&
    Number.isFinite(Number(value))
    ? Number(value)
    : null;
};

export const toBreadcrumbRequest = ({
  category,
  data,
}: ToBreadcrumbRequestParams): BreadcrumbRequest | null => {
  const { method, span_id: spanId, trace_id: traceId, url } = data;

  if (
    (category !== "fetch" && category !== "xhr") ||
    typeof method !== "string" ||
    typeof url !== "string"
  ) {
    return null;
  }

  const location = URL.canParse(url) ? new URL(url) : null;

  return {
    durationMs: readNumber(data.duration_ms),
    host: location?.host ?? "",
    method,
    path: location?.pathname ?? url,
    spanId: typeof spanId === "string" && spanId ? spanId : null,
    status: readNumber(data.status_code),
    traceId: typeof traceId === "string" && traceId ? traceId : null,
  };
};
