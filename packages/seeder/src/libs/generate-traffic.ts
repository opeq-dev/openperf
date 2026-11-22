import { faker } from "@faker-js/faker/locale/en";
import { sift } from "radashi";

import { ENVIRONMENT_WEIGHTS, type SeedPlatform } from "./constants";
import { createPageView } from "./create-page-view";
import { createServerTransaction } from "./create-server-transaction";
import { getIncidentWindow } from "./get-incident-window";
import { isInIncident } from "./is-in-incident";
import { isSeededPlatform } from "./is-seeded-platform";
import type { SeedHour } from "./list-seed-hours";
import { pickMomentIn } from "./pick-moment-in";
import type { SeedRates } from "./resolve-rates";
import type { SeedWindow } from "./resolve-window";
import { sampleCount } from "./sample-count";
import type { Scenario, SpanDraft, TrafficSample } from "./types";

interface GenerateTrafficParams {
  hours: readonly SeedHour[];
  platform: SeedPlatform;
  rates: SeedRates;
  scenario: Scenario;
  window: SeedWindow;
}

interface Traffic {
  pageViews: TrafficSample[];
  spans: SpanDraft[];
  transactions: TrafficSample[];
}

export const generateTraffic = (params: GenerateTrafficParams): Traffic => {
  const incident = getIncidentWindow(params.window);

  const serverWeights = params.scenario.serverRoutes.map((route) => ({
    weight: route.weight,
    value: route,
  }));

  const browserWeights = params.scenario.browserRoutes.map((route) => ({
    weight: route.weight,
    value: route,
  }));

  const pickUser = () =>
    faker.helpers.maybe(() => faker.helpers.arrayElement(params.scenario.users), {
      probability: 0.8,
    }) ?? null;

  const withServer = isSeededPlatform({ seed: params.platform, platform: "server" });
  const scale = params.scenario.profile.trafficScale;

  const repeatPerHour = <T>(perDay: number, create: (hour: SeedHour) => T): T[] =>
    params.hours.flatMap((hour) =>
      faker.helpers.multiple(() => create(hour), {
        count: sampleCount(
          (perDay / 24) * hour.factor * faker.number.float({ min: 0.85, max: 1.15 }),
        ),
      }),
    );

  const transactions = repeatPerHour(
    withServer ? params.rates.transactionsPerDay * scale : 0,
    (hour) => {
      const start = pickMomentIn(hour);

      return createServerTransaction({
        scenario: params.scenario,
        route: faker.helpers.weightedArrayElement(serverWeights),
        environment: faker.helpers.weightedArrayElement(ENVIRONMENT_WEIGHTS),
        user: pickUser(),
        start,
        incident: isInIncident({ moment: start, incident }),
      });
    },
  );

  const views = repeatPerHour(
    isSeededPlatform({ seed: params.platform, platform: "browser" })
      ? params.rates.pageViewsPerDay * scale
      : 0,
    (hour) =>
      createPageView({
        scenario: params.scenario,
        route: faker.helpers.weightedArrayElement(browserWeights),
        environment: faker.helpers.weightedArrayElement(ENVIRONMENT_WEIGHTS),
        user: pickUser(),
        start: pickMomentIn(hour),
        incident,
        withServer,
      }),
  );

  return {
    spans: [...transactions, ...views].flatMap((item) => item.spans),
    transactions: [
      ...transactions.map((transaction) => transaction.sample),
      ...sift(views.map((view) => view.server)),
    ],
    pageViews: views.map((view) => view.sample),
  };
};
