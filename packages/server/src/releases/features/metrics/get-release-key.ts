import type { ReleaseRef } from "../../../platform/clickhouse";

export const getReleaseKey = (release: ReleaseRef) =>
  `${release.projectId}\u0000${release.version}`;
