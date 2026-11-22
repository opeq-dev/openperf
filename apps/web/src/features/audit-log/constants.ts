import type { MessageDescriptor } from "@lingui/core";
import { msg } from "@lingui/core/macro";
import type { AuditAction, AuditOutcome, AuditSource } from "@openperf/shared";
import {
  IconBellRinging,
  IconBox,
  IconBug,
  IconBuilding,
  IconKey,
  IconPlug,
  IconSparkles,
  IconUsers,
  type TablerIcon,
} from "@tabler/icons-react";

export const AUDIT_PAGE_SIZE = 50;

export const auditCategories = [
  "access",
  "members",
  "organization",
  "projects",
  "alerts",
  "integrations",
  "errors",
  "mcp",
] as const;

export type AuditCategory = (typeof auditCategories)[number];

export const auditRanges = ["24h", "7d", "30d", "90d"] as const;

export type AuditRange = (typeof auditRanges)[number];

export const auditRangeDays: Record<AuditRange, number> = {
  "24h": 1,
  "7d": 7,
  "30d": 30,
  "90d": 90,
};

export const auditRangeLabels: Record<AuditRange, MessageDescriptor> = {
  "24h": msg`Last 24 hours`,
  "7d": msg`Last 7 days`,
  "30d": msg`Last 30 days`,
  "90d": msg`Last 90 days`,
};

export const auditCategoryLabels: Record<AuditCategory, MessageDescriptor> = {
  access: msg`Access`,
  members: msg`Members`,
  organization: msg`Organization`,
  projects: msg`Projects`,
  alerts: msg`Alerts`,
  integrations: msg`Integrations`,
  errors: msg`Errors`,
  mcp: msg`MCP calls`,
};

export const auditCategoryIcons: Record<AuditCategory, TablerIcon> = {
  access: IconKey,
  members: IconUsers,
  organization: IconBuilding,
  projects: IconBox,
  alerts: IconBellRinging,
  integrations: IconPlug,
  errors: IconBug,
  mcp: IconSparkles,
};

export const auditOutcomeLabels: Record<AuditOutcome, MessageDescriptor> = {
  success: msg`Success`,
  failure: msg`Failure`,
};

export const auditSourceLabels: Record<AuditSource, MessageDescriptor> = {
  web: msg`App`,
  api: msg`API`,
  mcp: msg`MCP`,
  integration: msg`Integration`,
  system: msg`System`,
};

export const auditActionCategories: Record<AuditAction, AuditCategory> = {
  "mcp.tool_called": "mcp",
  "error_group.status_changed": "errors",
  "project.created": "projects",
  "project.updated": "projects",
  "project.deleted": "projects",
  "environment.updated": "projects",
  "source_map.uploaded": "projects",
  "release.created": "projects",
  "release.updated": "projects",
  "release.deleted": "projects",
  "release.deployed": "projects",
  "alert_rule.created": "alerts",
  "alert_rule.updated": "alerts",
  "alert_rule.deleted": "alerts",
  "integration.connected": "integrations",
  "integration.updated": "integrations",
  "integration.disconnected": "integrations",
  "webhook.created": "integrations",
  "webhook.updated": "integrations",
  "webhook.deleted": "integrations",
  "code_mapping.created": "integrations",
  "code_mapping.updated": "integrations",
  "code_mapping.deleted": "integrations",
  "api_token.created": "access",
  "api_token.revoked": "access",
  "api_token.expired": "access",
  "mcp_settings.updated": "organization",
  "organization.updated": "organization",
  "invitation.sent": "members",
  "invitation.accepted": "members",
  "invitation.canceled": "members",
  "member.role_changed": "members",
  "member.removed": "members",
  "auth.signed_in": "access",
  "auth.sign_in_failed": "access",
  "auth.signed_out": "access",
  "auth.session_revoked": "access",
  "auth.passkey_added": "access",
  "auth.passkey_removed": "access",
  "oauth.consent_granted": "access",
};
