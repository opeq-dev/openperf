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
  resolveProject,
  resolveRates,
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

interface SeedProjectParams {
  author?: AuditActor | undefined;
  connection: ClickhouseConnection;
  database: Database;
  days: number;
  only: ReadonlySet<SeedSignal>;
  onProgress?: ((progress: SeedProgress) => void) | undefined;
  platform: SeedPlatform;
  project: string;
  reset: boolean;
  seed: string;
  storage: null | Pick<S3Client, "delete" | "file" | "write">;
  volume: number;
}

export const seedProject = async (params: SeedProjectParams): Promise<SeedSummary> => {
  const target = await resolveProject({ database: params.database, reference: params.project });
  faker.seed(Bun.hash.crc32(params.seed));
  const window = resolveWindow({ days: params.days });

  const scenario = buildScenario({
    volume: params.volume,
    platform: params.platform,
    window,
    organizationId: target.organizationId,
    seed: params.seed,
    slug: target.slug,
    taken: await findLiveVersions({
      database: params.database,
      projectId: target.id,
      organizationId: target.organizationId,
    }),
  });

  const rates = resolveRates({ volume: params.volume });
  const wants = (signal: SeedSignal): boolean => params.only.size === 0 || params.only.has(signal);
  const estimate = estimateRowCount({ days: params.days, platform: params.platform, rates });

  if (estimate > ROW_ESTIMATE_CEILING) {
    params.onProgress?.({ type: "estimate", rows: estimate });
  }

  if (params.reset) {
    params.onProgress?.({ type: "reset", projectId: target.id });
    await resetProjectTelemetry({ ...params, projectId: target.id });
  }

  const shape = new TableShape(params.connection);
  const sourceMaps =
    params.storage && wants("errors") && params.platform !== "server"
      ? await uploadSourceMaps({
          ...params,
          storage: params.storage,
          projectId: target.id,
          scenario,
        })
      : 0;

  const author = params.author ?? (await findTriageAuthor(params.database, target.organizationId));

  const { fingerprints, ...totals } = await seedTimeline({
    ...params,
    author,
    organizationId: target.organizationId,
    projectId: target.id,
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
        organizationId: target.organizationId,
        projectId: target.id,
        scenario,
        shape,
        window,
      })
    : { fingerprint: null, regressed: false };

  const summary: SeedSummary = {
    ...totals,
    projectId: target.id,
    projectName: target.name,
    days: params.days,
    platform: params.platform,
    regressed: regression.regressed,
    sourceMaps,
    releases:
      wants("errors") || wants("traces")
        ? await seedReleases({
            database: params.database,
            organizationId: target.organizationId,
            projectId: target.id,
            releases: scenario.releases,
          })
        : 0,
  };

  if (wants("errors")) {
    await checkTriage({ ...params, projectId: target.id, skip: regression.fingerprint });
  }

  return summary;
};
