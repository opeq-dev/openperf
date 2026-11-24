import { beforeEach, describe, expect, it, mock } from "bun:test";

import * as seeder from "@openperf/seeder";
import { createCache } from "@openperf/server/cache";
import { ReadCache } from "@openperf/server/clickhouse";
import * as ingest from "@openperf/server/ingest";
import { ingestQueues } from "@openperf/server/ingest";
import { createFakeBoss, createTestClickhouse } from "@openperf/server/testing";

const cleanupProject = mock<typeof ingest.cleanupProject>();
const seedDemo = mock<typeof seeder.seedDemo>();

await mock.module("@openperf/server/ingest", () => ({ ...ingest, cleanupProject }));
await mock.module("@openperf/seeder", () => ({ ...seeder, seedDemo }));

const { registerProjectWorkers } = await import("./register-project-workers");

const clickhouse = createTestClickhouse();
const cache = new ReadCache({ cache: createCache({ namespace: "test" }), clickhouse });

const registerWithFakeBoss = async () => {
  const fake = createFakeBoss();
  await registerProjectWorkers({
    boss: fake.boss,
    cache,
    clickhouse,
    database: fake.database,
    storage: null,
  });
  return fake;
};

describe("registerProjectWorkers", () => {
  beforeEach(() => {
    cleanupProject.mockReset();
    seedDemo.mockReset();
  });

  it("should clean up the project when a cleanup job runs", async () => {
    const { runJob } = await registerWithFakeBoss();

    await runJob(ingestQueues.projectCleanup, { projectId: "project-1" });

    expect(cleanupProject).toHaveBeenCalledWith({
      clickhouse,
      storage: null,
      projectId: "project-1",
    });
  });

  it("should seed the organization demo with the retry count when a seed job runs", async () => {
    const { database, runJob } = await registerWithFakeBoss();

    await runJob(ingestQueues.demoProjectSeed, { organizationId: "organization-1" });

    expect(seedDemo).toHaveBeenCalledWith({
      cache,
      connection: clickhouse,
      database,
      storage: null,
      organizationId: "organization-1",
      retryCount: 0,
    });
  });
});
