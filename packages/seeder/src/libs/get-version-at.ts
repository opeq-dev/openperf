import { STAGING_LEAD_MS } from "./constants";
import type { ScenarioRelease } from "./types";

interface GetVersionAtParams {
  environment: string;
  moment: Date;
  releases: readonly Pick<ScenarioRelease, "deployedAt" | "version">[];
}

export const getVersionAt = (params: GetVersionAtParams) => {
  const lead = params.environment === "staging" ? STAGING_LEAD_MS : 0;

  return (
    params.releases.findLast(
      (release) => release.deployedAt.getTime() - lead <= params.moment.getTime(),
    )?.version ??
    params.releases[0]?.version ??
    "1.0.0"
  );
};
