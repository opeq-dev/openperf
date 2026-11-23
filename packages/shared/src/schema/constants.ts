export const apiErrorCodes = [
  "ALERT_RULE_FAILURE_RATE_INVALID",
  "ALERT_RULE_INTEGRATION_INVALID",
  "ALERT_RULE_NOT_FOUND",
  "ALERT_RULE_SPIKE_THRESHOLD_INVALID",
  "ALERT_RULE_SUBSCRIBER_INVALID",
  "ALERT_RULE_THRESHOLD_REQUIRED",
  "API_TOKEN_INVALID",
  "API_TOKEN_NOT_ALLOWED",
  "API_TOKEN_NOT_FOUND",
  "AUDIT_EVENT_NOT_FOUND",
  "AUTHENTICATION_REQUIRED",
  "CODE_MAPPING_CONFLICT",
  "CODE_MAPPING_NOT_FOUND",
  "CURSOR_INVALID",
  "DEMO_PROJECT_RATE_LIMITED",
  "DEPLOY_PROJECT_NOT_IN_RELEASE",
  "DOMAIN_NOT_FOUND",
  "ERROR_GROUP_NOT_FOUND",
  "ERROR_ISSUE_EXISTS",
  "ERROR_ISSUE_NOT_FOUND",
  "IMAGE_INVALID",
  "IMAGE_NOT_FOUND",
  "INTEGRATION_ALERTS_UNSUPPORTED",
  "INTEGRATION_CALLBACK_UNSUPPORTED",
  "INTEGRATION_CREDENTIALS_REJECTED",
  "INTEGRATION_ISSUES_UNSUPPORTED",
  "INTEGRATION_NOT_CONFIGURED",
  "INTEGRATION_NOT_FOUND",
  "INTEGRATION_RATE_LIMITED",
  "INTEGRATION_REQUEST_REJECTED",
  "INTEGRATION_UNAVAILABLE",
  "INTEGRATION_WEBHOOK_SECRET_INVALID",
  "INTEGRATION_WEBHOOK_UNSUPPORTED",
  "MCP_DISABLED",
  "ORGANIZATION_ACCESS_DENIED",
  "ORGANIZATION_HAS_PROJECTS",
  "ORGANIZATION_OWNER_ACCESS_DENIED",
  "ORGANIZATION_REQUIRED",
  "ORGANIZATION_SLUG_RESERVED",
  "ORGANIZATION_WRITE_ACCESS_DENIED",
  "PROJECT_ACCESS_DENIED",
  "PROJECT_NOT_FOUND",
  "PROJECT_OUTSIDE_ORGANIZATION",
  "QUERY_NOT_FOUND",
  "RATE_LIMITED",
  "RELEASE_NOT_FOUND",
  "RELEASE_PROJECT_NOT_FOUND",
  "RELEASE_VERSION_CONFLICT",
  "REPLAY_NOT_FOUND",
  "REPOSITORY_NOT_FOUND",
  "SOURCE_MAP_DUPLICATE_UPLOAD",
  "SOURCE_MAP_FILES_REQUIRED",
  "SOURCE_MAP_INVALID",
  "SOURCE_MAP_INVALID_EXTENSION",
  "STORAGE_NOT_CONFIGURED",
  "TRACE_NOT_FOUND",
  "TRANSACTION_NOT_FOUND",
  "UPLOAD_IMAGE_REQUIRED",
  "UPLOAD_INVALID_CONTENT_TYPE",
  "UPLOAD_LIMIT_EXCEEDED",
  "UPLOAD_TOO_LARGE",
  "VALIDATION_ERROR",
  "WEBHOOK_NOT_FOUND",
  "WEBHOOKS_UNAVAILABLE",
] as const;

export type ApiErrorCode = (typeof apiErrorCodes)[number];

export const auditActions = [
  "mcp.tool_called",
  "error_group.status_changed",
  "project.created",
  "project.updated",
  "project.deleted",
  "environment.updated",
  "source_map.uploaded",
  "release.created",
  "release.updated",
  "release.deleted",
  "release.deployed",
  "alert_rule.created",
  "alert_rule.updated",
  "alert_rule.deleted",
  "integration.connected",
  "integration.updated",
  "integration.disconnected",
  "webhook.created",
  "webhook.updated",
  "webhook.deleted",
  "code_mapping.created",
  "code_mapping.updated",
  "code_mapping.deleted",
  "api_token.created",
  "api_token.revoked",
  "api_token.expired",
  "mcp_settings.updated",
  "organization.updated",
  "invitation.sent",
  "invitation.accepted",
  "invitation.canceled",
  "member.role_changed",
  "member.removed",
  "auth.signed_in",
  "auth.sign_in_failed",
  "auth.signed_out",
  "auth.session_revoked",
  "auth.passkey_added",
  "auth.passkey_removed",
  "oauth.consent_granted",
] as const;

export const auditOutcomes = ["success", "failure"] as const;

export const auditSources = ["web", "api", "mcp", "integration", "system"] as const;

export const errorGroupStatuses = [
  "unresolved",
  "regressed",
  "resolved",
  "archived",
  "ignored",
] as const;

export const errorLevels = ["warn", "error", "fatal"] as const;

export type ErrorLevel = (typeof errorLevels)[number];

export const inboundFilters = ["browser_extensions", "known_noise", "web_crawlers"] as const;

export type InboundFilter = (typeof inboundFilters)[number];

export const memberRoles = ["owner", "admin", "member"] as const;

export type MemberRole = (typeof memberRoles)[number];

export const writableMemberRoles: ReadonlySet<string> = new Set<MemberRole>(["owner", "admin"]);

export const platforms = ["server", "browser", "mobile", "unknown"] as const;

export type Platform = (typeof platforms)[number];

export const severities = ["trace", "debug", "info", "warn", "error", "fatal"] as const;

export const spanStatuses = ["unset", "ok", "error"] as const;

export type SpanStatus = (typeof spanStatuses)[number];

export const webhookEventTypes = [
  "error.created",
  "error.regressed",
  "release.created",
  "release.deployed",
  "alert.firing",
  "alert.resolved",
] as const;

export type WebhookEventType = (typeof webhookEventTypes)[number];

export const MAX_WEBHOOK_FAILURES = 10;

export const webVitalNames = ["lcp", "fcp", "cls", "inp", "ttfb"] as const;

export type WebVitalName = (typeof webVitalNames)[number];

export const webVitalThresholds: Record<WebVitalName, { good: number; poor: number }> = {
  lcp: { good: 2500, poor: 4000 },
  fcp: { good: 1800, poor: 3000 },
  cls: { good: 0.1, poor: 0.25 },
  inp: { good: 200, poor: 500 },
  ttfb: { good: 800, poor: 1800 },
};
