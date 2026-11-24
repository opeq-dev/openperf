import { createContextKey, type TextMapGetter } from "@opentelemetry/api";

export const BUN_FETCH_INSTRUMENTATION = "@openperf/instrumentation-bun-fetch";

export const BUN_SERVE_INSTRUMENTATION = "@openperf/instrumentation-bun-serve";

export const DEFAULT_PORTS: Readonly<Record<string, number>> = { "http:": 80, "https:": 443 };

export const DISPATCHED_KEY: symbol = createContextKey("openperf.bun.dispatched");

export const HEADERS_GETTER: TextMapGetter<Headers> = {
  get: (headers, key) => headers.get(key) ?? undefined,
  keys: (headers) => [...headers.keys()],
};
