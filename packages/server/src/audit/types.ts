import type { AuditAction, AuditOutcome, AuditSource } from "@openperf/shared";

import type { AuditActorType } from "./audit-actor-type-schema";

export interface AuditActor {
  id: string;
  label: string;
  type: AuditActorType;
}

export interface AuditClient {
  id: string;
  name: string;
}

export interface AuditContext {
  actor: AuditActor;
  ip: null | string;
  oauthClient: AuditClient | null;
  organizationId: string;
  requestId: null | string;
  source: AuditSource;
  userAgent: null | string;
}

export interface AuditCursor {
  id: string;
  ms: number;
}

export interface AuditEventInput {
  action: AuditAction;
  details?: Record<string, unknown> | undefined;
  durationMs?: number | undefined;
  errorCode?: null | string | undefined;
  outcome?: AuditOutcome | undefined;
  projectId?: null | string | undefined;
  target?: AuditTarget | null | undefined;
}

export interface AuditFilter {
  actions?: readonly AuditAction[] | undefined;
  actorId?: string | undefined;
  from?: string | undefined;
  sources?: readonly AuditSource[] | undefined;
  to?: string | undefined;
}

export interface AuditOrganizationPurgeJob {
  organizationId: string;
}

interface AuditTarget {
  id: string;
  label: string;
  type: string;
}
