import type { NormalizedError } from "@openperf/server/otlp";
import { OPENPERF_ATTR } from "@openperf/shared/attributes";

interface BuildNormalizedErrorParams {
  errorId?: string;
  fingerprint?: string;
  traceId?: null | string;
}

export const buildNormalizedError = ({
  errorId,
  traceId = null,
  fingerprint = "fingerprint",
}: BuildNormalizedErrorParams = {}): NormalizedError => ({
  id: crypto.randomUUID(),
  fingerprint,
  timestamp: "2026-09-01T10:00:00.000Z",
  environment: "production",
  serviceName: "checkout",
  platform: "server",
  level: "error",
  handled: null,
  type: "TypeError",
  message: "boom",
  culprit: null,
  stack: null,
  rawStack: null,
  transaction: null,
  traceId,
  spanId: null,
  userId: null,
  attributes: errorId ? { [OPENPERF_ATTR.errorId]: errorId } : {},
  resourceAttributes: {},
  breadcrumbs: [],
});
