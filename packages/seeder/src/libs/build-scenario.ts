import { faker } from "@faker-js/faker/locale/en";
import { createCulprit, createFingerprint } from "@openperf/server/otlp";
import { parseStackTrace } from "@openperf/stacktrace";
import { mapify } from "radashi";

import { browserRoutes } from "./browser-routes";
import { buildProjectReleases } from "./build-project-releases";
import { buildReleaseTimeline } from "./build-release-timeline";
import type { SeedPlatform } from "./constants";
import { type ErrorTemplate, errorTemplates } from "./error-templates";
import { generateErrorTemplate } from "./generate-error-template";
import { generateOpaqueId } from "./generate-opaque-id";
import { generateRequestTargets } from "./generate-request-targets";
import { generateResourceRoutes } from "./generate-resource-routes";
import { getIncidentWindow } from "./get-incident-window";
import { isSeededPlatform } from "./is-seeded-platform";
import { resolveWindow, type SeedWindow } from "./resolve-window";
import { serverRoutes } from "./server-routes";
import { buildSourceBundle } from "./source-maps";
import type { ErrorDefinition, Scenario } from "./types";

const toDefinition = (template: ErrorTemplate): ErrorDefinition => {
  const frames = parseStackTrace(template.stack).frames;

  return {
    ...template,
    fingerprint: createFingerprint({
      type: template.type,
      message: template.message,
      stack: template.stack,
      frames,
    }),
    culprit: createCulprit({ frames, transaction: template.tie?.transaction ?? null }),
  };
};

interface BuildScenarioParams {
  organizationId?: string | undefined;
  platform?: SeedPlatform | undefined;
  seed?: string | undefined;
  slug?: string | undefined;
  taken?: ReadonlySet<string> | undefined;
  volume: number;
  window?: SeedWindow | undefined;
}

export const buildScenario = (params: BuildScenarioParams): Scenario => {
  const seed = params.platform ?? "all";
  const window = params.window ?? resolveWindow({ days: 14 });

  const users = Array.from({ length: faker.number.int({ min: 30, max: 300 }) }, () => {
    const name = faker.person.fullName();
    return { id: generateOpaqueId(), name, email: faker.internet.email() };
  });

  const products = Array.from({ length: 24 }, () => faker.commerce.productName());
  const wanted = Math.max(errorTemplates.length, Math.min(600, Math.round(40 * params.volume)));

  const definitions = mapify(
    errorTemplates.map((template) => toDefinition(template)),
    (definition) => definition.fingerprint,
  );

  for (let attempt = 0; definitions.size < wanted && attempt < wanted * 6; attempt += 1) {
    const definition = toDefinition(
      generateErrorTemplate(definitions.size - errorTemplates.length),
    );

    if (!definitions.has(definition.fingerprint)) {
      definitions.set(definition.fingerprint, definition);
    }
  }

  const errors = [...definitions.values()].filter((definition) =>
    isSeededPlatform({ seed, platform: definition.platform }),
  );

  const brand = faker.internet.domainWord();
  const brandDomain = `${brand}.${faker.helpers.arrayElement(["com", "io", "app", "dev", "co", "shop"])}`;
  const resourceRoutes = generateResourceRoutes();
  const scenarioRoutes = [...serverRoutes, ...resourceRoutes.serverRoutes];

  return {
    users,
    products,
    serverRoutes: scenarioRoutes,
    browserRoutes: [...browserRoutes, ...resourceRoutes.browserRoutes],
    errors,
    bundle: buildSourceBundle(errors),
    apiOrigin: `https://api.${brandDomain}`,
    webOrigin: `https://${brandDomain}`,
    requestTargets: generateRequestTargets({ brand, brandDomain }),
    profile: {
      trafficScale: faker.number.float({ min: 0.5, max: 2.2 }),
      latencyScale: faker.number.float({ min: 0.6, max: 2 }),
      failureScale: faker.number.float({ min: 0.5, max: 2.5 }),
      clientErrorRate: faker.number.float({ min: 0.01, max: 0.06 }),
      vitals: {
        good: faker.number.int({ min: 40, max: 75 }),
        fair: faker.number.int({ min: 15, max: 35 }),
        poor: faker.number.int({ min: 5, max: 25 }),
      },
    },
    releases: buildProjectReleases({
      timeline: buildReleaseTimeline({
        organizationId: params.organizationId ?? "openperf",
        window,
        incident: getIncidentWindow(window),
      }),
      seed: params.seed ?? "openperf",
      slug: params.slug ?? "project",
      taken: params.taken ?? new Set(),
      until: window.to,
    }),
  };
};
