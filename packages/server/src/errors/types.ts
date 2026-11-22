import type { ErrorGroupStatus, ErrorLevel, Platform } from "@openperf/shared";

import type { ErrorEvent } from "../otlp";
import type { QueryWindow, ReleaseRef } from "../platform/clickhouse";
import type { DatabaseTransaction, errorGroup } from "../platform/postgres";
import type { errorGroupSorts } from "./constants";
import type { ErrorOccurrenceSummary } from "./features/events/error-occurrence-summary-schema";

export interface ErrorGroupFacts {
  count: number;
  environments: string[];
  lastSeenAt: null | string;
  sample: ErrorOccurrenceSummary | null;
  services: string[];
  users: number;
}

export interface ErrorGroupsFilter extends QueryWindow {
  environment?: readonly string[] | undefined;
  handled?: readonly ErrorHandledFilter[] | undefined;
  level?: readonly ErrorLevel[] | undefined;
  limit: number;
  message?: string | undefined;
  offset: number;
  order?: "asc" | "desc" | undefined;
  platform?: readonly Platform[] | undefined;
  release?: readonly ReleaseRef[] | undefined;
  service?: readonly string[] | undefined;
  since?: ReadonlyMap<string, string> | undefined;
  sort: ErrorGroupSort;
  status?: readonly ErrorGroupStatus[] | undefined;
}

export type ErrorGroupSort = (typeof errorGroupSorts)[number];

export type ErrorObservation = Pick<
  ErrorEvent,
  | "culprit"
  | "environment"
  | "fingerprint"
  | "handled"
  | "level"
  | "message"
  | "platform"
  | "projectId"
  | "timestamp"
  | "type"
>;

export type FoldErrorGroups = (
  observations: readonly ErrorObservation[],
) => Promise<Map<string, typeof errorGroup.$inferSelect>>;

export interface IssueSignal {
  changedAt: string;
  environments: string[];
  fingerprint: string;
  groupId: string;
  kind: "new" | "regressed";
  projectId: string;
}

export interface MergedGroup {
  environments: Set<string>;
  key: string;
  lastSeen: string;
  oldest: ErrorObservation;
}

export type PublishIssueSignals = (
  transaction: DatabaseTransaction,
  signals: IssueSignal[],
) => Promise<void>;

export interface ReleaseSince extends ReleaseRef {
  since: string;
}

type ErrorHandledFilter = "handled" | "unhandled";
