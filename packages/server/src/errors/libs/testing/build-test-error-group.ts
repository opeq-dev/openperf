import type { ErrorGroupStatus } from "@openperf/shared";

import type { errorGroup } from "../../../platform/postgres";
import type { ErrorObservation } from "../../types";

export const buildTestErrorGroup = (
  observation: ErrorObservation,
  status: ErrorGroupStatus,
): typeof errorGroup.$inferSelect => ({
  id: `g-${observation.projectId}-${observation.fingerprint}`,
  projectId: observation.projectId,
  fingerprint: observation.fingerprint,
  type: observation.type,
  message: observation.message,
  culprit: observation.culprit,
  level: observation.level,
  platform: observation.platform,
  handled: observation.handled,
  status,
  statusChangedAt: new Date(observation.timestamp),
  statusChangedBy: null,
  firstSeenAt: new Date(observation.timestamp),
  revision: 1,
  createdAt: new Date(observation.timestamp),
  updatedAt: new Date(observation.timestamp),
});
