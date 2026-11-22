import { OPENPERF_ATTR } from "@openperf/shared/attributes";

import type { NormalizedError } from "../../../otlp";

interface GetErrorClaimKeyParams {
  error: Pick<NormalizedError, "attributes" | "fingerprint" | "traceId">;
  projectId: string;
}

export const getErrorClaimKey = ({ error, projectId }: GetErrorClaimKeyParams): null | string => {
  const errorId = error.attributes[OPENPERF_ATTR.errorId];

  if (errorId) {
    return `ingest:error:${projectId}:id:${errorId}`;
  }

  return error.traceId
    ? `ingest:error:${projectId}:trace:${error.traceId}:${error.fingerprint}`
    : null;
};
