import {
  IngestProjectQuotaError,
  IngestQueueFullError,
  IngestQueueUnavailableError,
} from "@openperf/server/ingest";
import { assignLogContext } from "@openperf/server/logging";

import { createJsonError } from "../http/create-json-error";
import { QUEUE_RETRY_AFTER_MS } from "./constants";

export const mapQueueError = (error: unknown, request: Request): null | Response => {
  if (error instanceof IngestQueueFullError) {
    return createJsonError({
      status: 429,
      message: "Ingestion queue is full",
      request,
      retryAfterMs: QUEUE_RETRY_AFTER_MS,
    });
  }

  if (error instanceof IngestProjectQuotaError) {
    return createJsonError({
      status: 429,
      message: "Project ingestion quota exceeded",
      request,
      retryAfterMs: error.retryAfterMs,
    });
  }

  if (error instanceof IngestQueueUnavailableError) {
    assignLogContext({ err: error });
    return createJsonError({
      status: 503,
      message: "Ingestion is unavailable",
      request,
      retryAfterMs: QUEUE_RETRY_AFTER_MS,
    });
  }

  return null;
};
