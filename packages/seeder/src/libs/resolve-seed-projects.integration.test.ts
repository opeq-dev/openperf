import { afterAll, describe, expect, it } from "bun:test";

import { createTestDatabase } from "@openperf/server/testing";

import { resolveSeedProjects } from "./resolve-seed-projects";
import { TEST_SEEDER_DATABASE_URL } from "./testing";

const { client, database } = createTestDatabase(TEST_SEEDER_DATABASE_URL);

afterAll(() => client.close());

describe("resolveSeedProjects", () => {
  it("should refuse an organization that does not exist", async () => {
    await expect(resolveSeedProjects({ database, reference: "missing-org" })).rejects.toThrow(
      'Organization "missing-org" not found',
    );
  });
});
