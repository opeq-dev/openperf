import { assignLogContext } from "@openperf/server/logging";
import { PayloadError, type PayloadErrorReason } from "@openperf/server/payload";

import { createJsonError } from "../http/create-json-error";
import { mapQueueError } from "./map-queue-error";

const STATUS_BY_REASON: Record<PayloadErrorReason, number> = {
  malformed: 400,
  too_large: 413,
  unsupported: 415,
};

export const mapIngestError = (error: unknown, request: Request): Response => {
  const queueError = mapQueueError(error, request);

  if (queueError) {
    return queueError;
  }

  if (error instanceof PayloadError) {
    return createJsonError({
      status: STATUS_BY_REASON[error.reason],
      message: error.message,
      request,
    });
  }

  assignLogContext({ err: error });
  return createJsonError({ status: 500, message: "Ingestion failed", request });
};
