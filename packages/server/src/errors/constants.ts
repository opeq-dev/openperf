import { errorEvent } from "../otlp";
import { buildColumnList } from "../platform/clickhouse";

export const ERROR_GROUPS_TABLE = "error_groups";

export const ERROR_GROUP_SYNC_PAGE_SIZE = 5000;

export const ERROR_GROUP_SYNC_OVERLAP_MS = 5 * 60_000;

export const KNOWN_GROUPS_LIMIT = 10_000;

export const ERROR_COLUMNS = buildColumnList(errorEvent);

export const ERROR_SUMMARY_COLUMNS = buildColumnList(errorEvent.omit({ breadcrumbs: true }));

export const errorGroupSorts = ["lastSeen", "firstSeen", "events", "users"] as const;

export const ERROR_GROUP_SORT_COLUMNS = {
  lastSeen: "last_seen",
  firstSeen: "first_seen",
  events: "total",
  users: "users",
} as const satisfies Record<(typeof errorGroupSorts)[number], string>;

export const ERROR_GROUP_REGISTRY = `SELECT project_id, fingerprint, group_id, status, status_changed_at,
     first_seen, type, message, culprit, level, platform, handled
   FROM error_groups FINAL
   WHERE project_id IN {projectIds:Array(String)}`;

export const HANDLED_VALUES: Readonly<Record<string, boolean | null>> = {
  handled: true,
  unhandled: false,
  unknown: null,
};

export const SAMPLE_EVENT_LIMIT = 10_000;

export const SAMPLE_WINDOW_MS = 30 * 24 * 60 * 60 * 1000;

export const TRACE_ERROR_LIMIT = 500;
