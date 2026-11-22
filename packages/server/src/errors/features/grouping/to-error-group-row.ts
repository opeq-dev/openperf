import type { errorGroup } from "../../../platform/postgres";

const handledValues = { true: "handled", false: "unhandled", null: "unknown" } as const;

export const toErrorGroupRow = (group: typeof errorGroup.$inferSelect) => ({
  project_id: group.projectId,
  fingerprint: group.fingerprint,
  group_id: group.id,
  status: group.status,
  status_changed_at: group.statusChangedAt.toISOString(),
  first_seen: group.firstSeenAt.toISOString(),
  type: group.type,
  message: group.message,
  culprit: group.culprit ?? "",
  level: group.level,
  platform: group.platform,
  handled: handledValues[`${group.handled}`],
  revision: group.revision,
});
