import {
  ATTR_HTTP_REQUEST_METHOD,
  ATTR_HTTP_RESPONSE_STATUS_CODE,
  ATTR_SERVER_ADDRESS,
  ATTR_URL_FULL,
} from "@openperf/shared/attributes";

import { compactAttributes } from "../../../core";
import type { BrowserClient } from "../client";
import { getNowMs } from "../time";
import { REQUEST_ACTIVITY_TIMEOUT_MS } from "./constants";
import type { RequestOutcome, TracedRequest } from "./types";

export interface StartRequestParams {
  category: "fetch" | "xhr";
  client: BrowserClient;
  method: string;
  url: URL;
}

const getErrorType = (outcome: RequestOutcome) => {
  if ("errorType" in outcome) {
    return outcome.errorType;
  }

  return "status" in outcome && outcome.status >= 400 ? String(outcome.status) : undefined;
};

export const startRequest = ({
  category,
  client,
  method,
  url,
}: StartRequestParams): TracedRequest => {
  const startTimeMs = getNowMs();
  const span = client.createSpan({
    attributes: {
      [ATTR_HTTP_REQUEST_METHOD]: method,
      [ATTR_SERVER_ADDRESS]: url.hostname,
      [ATTR_URL_FULL]: url.href,
    },
    kind: "client",
    name: method,
    parent: client.getActiveSpan(),
    startTimeMs,
  });
  const done = client.startActivity(REQUEST_ACTIVITY_TIMEOUT_MS);

  return {
    finish: (outcome: RequestOutcome) => {
      const status = "status" in outcome ? outcome.status : undefined;
      const errorType = getErrorType(outcome);

      if (status !== undefined) {
        span.setAttribute(ATTR_HTTP_RESPONSE_STATUS_CODE, status);
      }

      if (errorType) {
        span.setError(errorType);
      }

      span.end();
      done();
      client.addBreadcrumb({
        category,
        data: compactAttributes({
          duration_ms: Math.max(0, Math.round(getNowMs() - startTimeMs)),
          method,
          span_id: span.sampled ? span.spanId : undefined,
          status_code: status,
          trace_id: span.sampled ? span.traceId : undefined,
          url: `${url.origin}${url.pathname}`,
        }),
        level: errorType ? "error" : "info",
      });
    },
    traceparent: span.toTraceparent(),
  };
};
