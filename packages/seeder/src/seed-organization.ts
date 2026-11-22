import { faker } from "@faker-js/faker/locale/en";
import type { AuditActor } from "@openperf/server/audit";
import { type ClickhouseConnection, TableShape } from "@openperf/server/clickhouse";
import type { Database } from "@openperf/server/postgres";
import type { S3Client } from "bun";

import {
  buildScenario,
  estimateRowCount,
  findLiveVersions,
  resetProjectTelemetry,
  resolveRates,
  resolveSeedProjects,
  resolveWindow,
  type SeedPlatform,
  type SeedProgress,
  seedReleases,
  type SeedSignal,
  type SeedSummary,
} from "./libs";
import { seedTimeline } from "./libs/seed-timeline";
import { createSourceMapResolver, uploadSourceMaps } from "./libs/source-maps";
import { checkTriage, findTriageAuthor, planTriage, stageRegression } from "./libs/triage";

const ROW_ESTIMATE_CEILING = 2_000_000;

interface SeedOrganizationParams {
  author?: AuditActor | undefined;
  connection: ClickhouseConnection;
  database: Database;
  days: number;
  only: ReadonlySet<SeedSignal>;
  onProgress?: ((progress: SeedProgress) => void) | undefined;
  organization: string;
  platform: SeedPlatform;
  reset: boolean;
  seed: string;
  storage: null | Pick<S3Client, "delete" | "file" | "write">;
  volume: number;
}

export const seedOrganization = async (params: SeedOrganizationParams): Promise<SeedSummary> => {
  const { organization, projects } = await resolveSeedProjects({
    database: params.database,
    reference: params.organization,
  });
  const projectIds = Object.values(projects);
  faker.seed(Bun.hash.crc32(params.seed));
  const window = resolveWindow({ days: params.days });

  const scenario = buildScenario({
    volume: params.volume,
    platform: params.platform,
    window,
    organizationId: organization.id,
    seed: params.seed,
    slug: organization.slug,
    taken: await findLiveVersions({
      database: params.database,
      projectIds,
      organizationId: organization.id,
    }),
  });

  const rates = resolveRates({ volume: params.volume });
  const wants = (signal: SeedSignal): boolean => params.only.size === 0 || params.only.has(signal);
  const estimate = estimateRowCount({ days: params.days, platform: params.platform, rates });

  if (estimate > ROW_ESTIMATE_CEILING) {
    params.onProgress?.({ type: "estimate", rows: estimate });
  }

  if (params.reset) {
    params.onProgress?.({ type: "reset", projects: projectIds.length });
    await resetProjectTelemetry({ ...params, projectIds });
  }

  const shape = new TableShape(params.connection);
  const sourceMaps =
    params.storage && wants("errors") && params.platform !== "server"
      ? await uploadSourceMaps({
          ...params,
          storage: params.storage,
          projectId: projects.web,
          scenario,
        })
      : 0;

  const author = params.author ?? (await findTriageAuthor(params.database, organization.id));

  const { fingerprints, ...totals } = await seedTimeline({
    ...params,
    author,
    organizationId: organization.id,
    projects,
    rates,
    resolver:
      params.storage && sourceMaps > 0
        ? createSourceMapResolver({ ...params, storage: params.storage })
        : null,
    scenario,
    shape,
    triage: wants("errors") ? planTriage({ scenario, window }) : [],
    wants,
    window,
  });

  const regression = wants("errors")
    ? await stageRegression({
        ...params,
        author,
        fingerprints,
        organizationId: organization.id,
        projects,
        scenario,
        shape,
        window,
      })
    : { fingerprint: null, regressed: false };

  if (wants("errors") || wants("traces")) {
    for (const projectId of projectIds) {
      await seedReleases({
        database: params.database,
        organizationId: organization.id,
        projectId,
        releases: scenario.releases,
      });
    }
  }

  const summary: SeedSummary = {
    ...totals,
    organizationName: organization.name,
    projects: projectIds.length,
    days: params.days,
    platform: params.platform,
    regressed: regression.regressed,
    sourceMaps,
    releases: wants("errors") || wants("traces") ? scenario.releases.length : 0,
  };

  if (wants("errors")) {
    await checkTriage({ ...params, projectIds, skip: regression.fingerprint });
  }

  return summary;
};
