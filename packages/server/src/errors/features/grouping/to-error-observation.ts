import type { NormalizedError } from "../../../otlp";
import type { ErrorObservation } from "../../types";

interface ToErrorObservationParams {
  error: NormalizedError;
  projectId: string;
}

export const toErrorObservation = ({
  projectId,
  error,
}: ToErrorObservationParams): ErrorObservation => ({
  projectId,
  fingerprint: error.fingerprint,
  type: error.type,
  message: error.message,
  culprit: error.culprit,
  level: error.level,
  platform: error.platform,
  handled: error.handled,
  environment: error.environment,
  timestamp: error.timestamp,
});
