import type { errorGroup } from "../../../platform/postgres";
import type { ErrorGroupTriage } from "./error-group-triage-schema";

export const toErrorGroupTriage = (row: typeof errorGroup.$inferSelect): ErrorGroupTriage => ({
  id: row.id,
  projectId: row.projectId,
  fingerprint: row.fingerprint,
  type: row.type,
  message: row.message,
  culprit: row.culprit,
  level: row.level,
  platform: row.platform,
  status: row.status,
  statusChangedAt: row.statusChangedAt.toISOString(),
  firstSeenAt: row.firstSeenAt.toISOString(),
  handled: row.handled,
});
