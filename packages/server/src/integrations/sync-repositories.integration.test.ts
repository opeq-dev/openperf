import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vite-plus/test";

import { type CodeRuntime, IntegrationError } from ".";
import { integration, repository } from "../platform/postgres";
import { createTestDatabase, insertTestProject } from "../testing";
import { REPOSITORY_BATCH_SIZE } from "./constants";
import { findCodeIntegration } from "./find-code-integration";
import { syncRepositories } from "./sync-repositories";

const { client, database } = createTestDatabase();

afterAll(async () => {
  await client.close();
});

const insertGithubIntegration = async () => {
  const organizationId = await insertTestProject(database);

  const [created] = await database
    .insert(integration)
    .values({
      organizationId,
      provider: "github",
      name: "github test",
      externalId: crypto.randomUUID(),
      credentials: "sealed",
    })
    .returning();

  if (!created) {
    throw new Error("Expected an integration");
  }

  return created;
};

const createCode = (listRepositories: CodeRuntime["listRepositories"]): CodeRuntime => ({
  provider: "github",
  listRepositories,
  compareCommits: vi.fn<CodeRuntime["compareCommits"]>(),
  buildFileUrl: vi.fn<CodeRuntime["buildFileUrl"]>(),
  blameFile: vi.fn<CodeRuntime["blameFile"]>(),
});

const listRepositories = (names: string[]) =>
  names.map((name) => ({
    externalId: name,
    name: `acme/${name}`,
    url: `https://github.com/acme/${name}`,
    defaultBranch: "main",
  }));

const syncListed = (found: typeof integration.$inferSelect, names: string[]) =>
  syncRepositories({
    database,
    found,
    code: createCode(() => Promise.resolve(listRepositories(names))),
  });

const readRepositories = (integrationId: string) =>
  database
    .select({ name: repository.name, status: repository.status })
    .from(repository)
    .where(eq(repository.integrationId, integrationId))
    .orderBy(repository.name);

const readIntegrationResult = async (integrationId: string) => {
  const [row] = await database
    .select({ status: integration.status, lastError: integration.lastError })
    .from(integration)
    .where(eq(integration.id, integrationId));

  return row;
};

describe("syncRepositories", () => {
  it("should keep listed repositories active and mark the missing ones removed", async () => {
    const found = await insertGithubIntegration();
    await syncListed(found, ["api", "web"]);
    await syncListed(found, ["api"]);

    expect(await readRepositories(found.id)).toEqual([
      { name: "acme/api", status: "active" },
      { name: "acme/web", status: "removed" },
    ]);
  });

  it("should reactivate a removed repository when it is listed again", async () => {
    const found = await insertGithubIntegration();
    await syncListed(found, ["api", "web"]);
    await syncListed(found, ["api"]);
    await syncListed(found, ["api", "web"]);

    expect(await readRepositories(found.id)).toEqual([
      { name: "acme/api", status: "active" },
      { name: "acme/web", status: "active" },
    ]);
  });

  it("should store every repository when the list exceeds one batch", async () => {
    const found = await insertGithubIntegration();
    await syncListed(
      found,
      Array.from({ length: REPOSITORY_BATCH_SIZE + 1 }, (_, index) => `repo-${index}`),
    );

    const rows = await readRepositories(found.id);
    expect(rows).toHaveLength(REPOSITORY_BATCH_SIZE + 1);
    expect(rows.every((row) => row.status === "active")).toBe(true);
  });

  it("should record a provider failure on the integration and rethrow it", async () => {
    const found = await insertGithubIntegration();
    const failure = new IntegrationError("permanent", "github revoked the installation");

    await expect(
      syncRepositories({ database, found, code: createCode(() => Promise.reject(failure)) }),
    ).rejects.toBe(failure);

    expect(await readIntegrationResult(found.id)).toEqual({
      status: "error",
      lastError: "github revoked the installation",
    });
  });

  it("should rethrow an unexpected failure without recording it on the integration", async () => {
    const found = await insertGithubIntegration();
    const failure = new Error("socket hang up");

    await expect(
      syncRepositories({ database, found, code: createCode(() => Promise.reject(failure)) }),
    ).rejects.toBe(failure);

    expect(await readIntegrationResult(found.id)).toEqual({
      status: found.status,
      lastError: null,
    });
  });
});

describe("findCodeIntegration", () => {
  it("should not find an integration of another organization", async () => {
    const found = await insertGithubIntegration();

    expect(
      await findCodeIntegration({
        database,
        integrations: { code: () => null },
        integrationId: found.id,
        organizationId: crypto.randomUUID(),
      }),
    ).toBeNull();
  });
});
