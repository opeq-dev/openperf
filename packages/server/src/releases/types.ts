import type { ReleaseRef } from "../platform/clickhouse";
import type { releaseProject } from "../platform/postgres";

export interface AdoptionPoint {
  hourMs: number;
  transactions: number;
}

export interface ReleaseComparison {
  component: ReleaseProjectRow;
  current: ReleaseSnapshot;
  previous: null | ReleaseSnapshot;
  prior: null | ReleaseProjectRow;
}

export interface ReleaseCounts {
  errors: number;
  failed: number;
  newIssues: number;
  transactions: number;
}

export interface ReleaseListFilter {
  environment?: readonly string[] | undefined;
  from: string;
  limit: number;
  offset: number;
  projectIds?: readonly string[] | undefined;
  to: string;
  version?: string | undefined;
}

export interface ReleaseMetrics {
  affectedUsers: number;
  errors: number;
  failed: number;
  firstSeenAt: null | string;
  issues: number;
  lastSeenAt: null | string;
  p50Ns: null | number;
  p95Ns: null | number;
  transactions: number;
  users: number;
}

export type ReleaseProjectRow = typeof releaseProject.$inferSelect;

export interface ReleaseScope {
  environment?: readonly string[] | undefined;
  refs: readonly ReleaseRef[];
}

interface ReleaseSnapshot {
  metrics: ReleaseMetrics | undefined;
  newIssues: number;
}
