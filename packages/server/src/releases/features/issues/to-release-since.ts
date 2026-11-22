import type { ReleaseSince } from "../../../errors";
import type { ReleaseRef } from "../../../platform/clickhouse";
import type { ReleaseMetrics } from "../../types";
import { getReleaseKey } from "../metrics";

interface ToReleaseSinceParams {
  components: readonly ReleaseRef[];
  firstSeen: ReadonlyMap<string, Pick<ReleaseMetrics, "firstSeenAt">>;
}

export const toReleaseSince = ({ components, firstSeen }: ToReleaseSinceParams): ReleaseSince[] =>
  components.flatMap((component) => {
    const since = firstSeen.get(getReleaseKey(component))?.firstSeenAt;

    return since ? [{ projectId: component.projectId, version: component.version, since }] : [];
  });
