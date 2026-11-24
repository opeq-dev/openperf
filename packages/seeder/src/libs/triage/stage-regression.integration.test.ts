import { afterAll, describe, expect, it } from "bun:test";

import { TableShape } from "@openperf/server/clickhouse";
import { errorGroup } from "@openperf/server/postgres";
import { createTestDatabase, insertTestProject } from "@openperf/server/testing";

import { buildScenario } from "../build-scenario";
import { resolveWindow } from "../resolve-window";
import { createTestSeederClickhouse, mapSeedProjects, TEST_SEEDER_DATABASE_URL } from "../testing";
import { REGRESSED_KEY } from "./constants";
import { stageRegression } from "./stage-regression";

const { client, database } = createTestDatabase(TEST_SEEDER_DATABASE_URL);
const connection = createTestSeederClickhouse();

afterAll(async () => {
  await Promise.all([client.close(), connection.close()]);
});

describe("stageRegression", () => {
  it("should return no fingerprint when the emitted error belongs to an ignored group", async () => {
    const projectId = await insertTestProject(database);
    const window = resolveWindow({ days: 1 });
    const scenario = buildScenario({ volume: 1, window });
    const definition = scenario.errors.find((item) => item.key === REGRESSED_KEY);

    if (!definition) {
      throw new Error("Expected the regressed error definition");
    }

    await database.insert(errorGroup).values({
      projectId,
      fingerprint: definition.fingerprint,
      type: definition.type,
      message: definition.message,
      level: definition.level,
      platform: definition.platform,
      status: "ignored",
      firstSeenAt: window.from,
    });

    expect(
      await stageRegression({
        author: { type: "system", id: "seeder", label: "Demo seeder" },
        connection,
        database,
        fingerprints: new Map(),
        organizationId: projectId,
        projects: mapSeedProjects(projectId),
        scenario,
        shape: new TableShape(connection),
        window,
      }),
    ).toEqual({ fingerprint: null, regressed: false });
  });
});
