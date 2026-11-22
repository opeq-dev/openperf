import { faker } from "@faker-js/faker/locale/en";

import { buildScenario } from "../build-scenario";
import { DAY_MS } from "../constants";
import type { SeedPlatform } from "../constants";
import { listSeedHours } from "../list-seed-hours";
import type { SeedWindow } from "../resolve-window";

interface BuildSeedFixtureParams {
  days: number;
  platform?: SeedPlatform | undefined;
  seed: number;
}

export const buildSeedFixture = (params: BuildSeedFixtureParams) => {
  faker.seed(params.seed);
  const to = new Date("2026-09-12T12:00:00");
  const window: SeedWindow = { from: new Date(to.getTime() - params.days * DAY_MS), to };

  return {
    scenario: buildScenario({ volume: 1, platform: params.platform }),
    window,
    hours: listSeedHours(window),
  };
};
