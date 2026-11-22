import type { SeedPlatform } from "../constants";
import { generateBatch } from "../generate-batch";
import { normalizeBatch } from "../ingest";
import { resolveRates } from "../resolve-rates";
import { buildSeedFixture } from "./build-seed-fixture";
import { mapSeedProjects } from "./map-seed-projects";

interface NormalizeSeedFixtureParams {
  days: number;
  platform?: SeedPlatform | undefined;
  seed: number;
  volume: number;
}

export const normalizeSeedFixture = ({
  days,
  platform = "all",
  seed,
  volume,
}: NormalizeSeedFixtureParams) => {
  const fixture = buildSeedFixture({ seed, days, platform });

  return normalizeBatch({
    projects: mapSeedProjects("project"),
    nowMs: fixture.window.to.getTime(),
    draft: generateBatch({
      ...fixture,
      platform,
      volume,
      rates: resolveRates({ volume }),
      withLogs: true,
      silences: new Map(),
    }),
  });
};
