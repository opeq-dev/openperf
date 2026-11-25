import type { NormalizedLog } from "../otlp";

export const serializeLog = (log: NormalizedLog, projectId: string) => ({
  id: log.id,
  project_id: projectId,
  timestamp: log.timestamp,
  observed_at: log.observedAt,
  severity: log.severity,
  severity_number: log.severityNumber,
  body: log.body,
  environment: log.environment,
  platform: log.platform,
  trace_id: log.traceId ?? "",
  span_id: log.spanId ?? "",
  scope_name: log.scopeName ?? "",
  attributes: log.attributes,
  resource_attributes: log.resourceAttributes,
});
