import { afterAll, afterEach, describe, expect, it, vi } from "bun:test";

import type { CodeRuntime } from "@openperf/server/integrations";
import { repository } from "@openperf/server/postgres";
import { createTestDatabase } from "@openperf/server/testing";

import {
  createTestApp,
  createTestTenant,
  getTestIntegrations,
  insertTestIntegration,
  TEST_API_DATABASE_URL,
} from "../../testing";

const app = await createTestApp();
const { client, database } = createTestDatabase(TEST_API_DATABASE_URL);

afterEach(() => {
  vi.restoreAllMocks();
});

afterAll(async () => {
  await app.close();
  await client.close();
});

const owner = await createTestTenant(app);
const outsider = await createTestTenant(app);

const createProject = async () =>
  (
    await owner.request({
      method: "POST",
      url: "/api/v1/projects",
      payload: { name: "Checkout", type: "node" },
    })
  ).json<{ id: string }>().id;

interface ShipReleasesParams {
  previous: boolean;
  ref?: string;
}

const shipReleases = async ({ previous, ref }: ShipReleasesParams) => {
  const projectId = await createProject();
  const ship = async (version: string) =>
    (
      await owner.request({
        method: "PUT",
        url: `/api/v1/releases/by-version/${version}/projects/${projectId}`,
        payload: ref ? { ref } : {},
      })
    ).json<{ id: string }>().id;

  if (previous) {
    await ship(`${projectId}-previous`);
  }

  return { projectId, releaseId: await ship(`${projectId}-head`) };
};

const mapRepository = async (projectId: string) => {
  const integrationId = await insertTestIntegration({
    database,
    organizationId: owner.organizationId,
    provider: "github",
  });
  const [created] = await database
    .insert(repository)
    .values({
      organizationId: owner.organizationId,
      integrationId,
      provider: "github",
      externalId: crypto.randomUUID(),
      name: "acme/checkout",
      url: "https://github.com/acme/checkout",
      defaultBranch: "main",
    })
    .returning({ id: repository.id });

  if (!created) {
    throw new Error("Expected a repository");
  }

  await owner.request({
    method: "POST",
    url: "/api/v1/code-mappings",
    payload: { projectId, repositoryId: created.id, stackRoot: "/app/", sourceRoot: "" },
  });
};

const commit = {
  sha: "a".repeat(40),
  message: "Fix checkout",
  authorName: "Ada",
  authorEmail: null,
  authorLogin: null,
  authorAvatarUrl: null,
  committedAt: null,
  url: "https://github.com/acme/checkout/commit/aaa",
};

describe("release commits api", () => {
  it.each([
    {
      when: "the provider compares the refs",
      compared: true,
      repositories: [
        {
          repository: expect.objectContaining({ name: "acme/checkout" }),
          totalCommits: 1,
          commits: [commit],
        },
      ],
    },
    { when: "the provider cannot compare the refs", compared: false, repositories: [] },
    {
      when: "the release names a branch",
      compared: true,
      ref: "main",
      repositories: [expect.objectContaining({ totalCommits: 1 })],
    },
  ])(
    "should list the commits of each mapped repository when $when",
    async ({ compared, ref = "b".repeat(40), repositories }) => {
      const compareCommits = vi.fn<CodeRuntime["compareCommits"]>(() =>
        Promise.resolve(compared ? { totalCommits: 1, commits: [commit] } : null),
      );
      vi.spyOn(getTestIntegrations(app), "code").mockReturnValue({
        blameFile: vi.fn<CodeRuntime["blameFile"]>(),
        buildFileUrl: vi.fn<CodeRuntime["buildFileUrl"]>(),
        compareCommits,
        listRepositories: vi.fn<CodeRuntime["listRepositories"]>(),
        provider: "github",
      });
      const { projectId, releaseId } = await shipReleases({ previous: true, ref });
      await mapRepository(projectId);

      const response = await owner.request({
        url: `/api/v1/releases/${releaseId}/commits`,
        query: { projectId },
      });

      expect(response.json()).toMatchObject({ status: "ok", repositories });
      expect(compareCommits).toHaveBeenCalledWith({
        credentials: "unused",
        repository: "acme/checkout",
        base: ref,
        head: ref,
      });
    },
  );

  it.each([
    { status: "no_previous", previous: false, ref: "abc123" },
    { status: "no_ref", previous: true },
    { status: "no_repository", previous: true, ref: "abc123" },
  ])("should answer $status for the commits of a release", async ({ status, ...shipped }) => {
    const { projectId, releaseId } = await shipReleases(shipped);
    const response = await owner.request({
      url: `/api/v1/releases/${releaseId}/commits`,
      query: { projectId },
    });
    expect(response.json()).toMatchObject({ status, repositories: [] });
  });

  it("should refuse a project the release does not ship", async () => {
    const { releaseId } = await shipReleases({ previous: false, ref: "abc123" });
    const response = await owner.request({
      url: `/api/v1/releases/${releaseId}/commits`,
      query: { projectId: owner.projectId },
    });
    expect(response.statusCode).toBe(404);
    expect(response.json()).toMatchObject({ code: "RELEASE_PROJECT_NOT_FOUND" });
  });

  it("should refuse a project of another organization", async () => {
    const { releaseId } = await shipReleases({ previous: false, ref: "abc123" });
    const response = await owner.request({
      url: `/api/v1/releases/${releaseId}/commits`,
      query: { projectId: outsider.projectId },
    });
    expect(response.statusCode).toBe(403);
    expect(response.json()).toMatchObject({ code: "PROJECT_OUTSIDE_ORGANIZATION" });
  });
});
