import { afterAll, describe, expect, it } from "bun:test";

import { repository } from "@openperf/server/postgres";
import { createTestDatabase } from "@openperf/server/testing";

import { ORGANIZATION_HEADER } from "../../common/auth";
import {
  bindTestRequest,
  createTestApp,
  createTestOrganization,
  createTestTenant,
  insertTestIntegration,
  TEST_API_DATABASE_URL,
} from "../../testing";
import { CodeMappingService } from "./code-mapping.service";

const app = await createTestApp();
const { client, database } = createTestDatabase(TEST_API_DATABASE_URL);

afterAll(async () => {
  await app.close();
  await client.close();
});

const owner = await createTestTenant(app);
const outsider = await createTestTenant(app);

const connectRepository = async (organizationId: string) => {
  const integrationId = await insertTestIntegration({
    database,
    organizationId,
    provider: "github",
  });
  const [created] = await database
    .insert(repository)
    .values({
      organizationId,
      integrationId,
      provider: "github",
      externalId: crypto.randomUUID(),
      name: "acme/storefront",
      url: "https://github.com/acme/storefront",
      defaultBranch: "main",
    })
    .returning({ id: repository.id });

  if (!created) {
    throw new Error("Expected a repository");
  }

  return created.id;
};

const ownerRepositoryId = await connectRepository(owner.organizationId);
const outsiderRepositoryId = await connectRepository(outsider.organizationId);

const createMapping = (payload: Record<string, string>, tenant = owner) =>
  tenant.request({ method: "POST", url: "/api/v1/code-mappings", payload });

const mapOwnerProject = async (stackRoot: string) =>
  (
    await createMapping({
      projectId: owner.projectId,
      repositoryId: ownerRepositoryId,
      stackRoot,
      sourceRoot: "web/",
    })
  ).json<{ id: string }>().id;

const listIds = async (tenant: Pick<typeof owner, "request">) =>
  (await tenant.request({ url: "/api/v1/code-mappings" }))
    .json<{ id: string }[]>()
    .map((mapping) => mapping.id);

describe("code mappings api", () => {
  it("should map a project to a repository of the organization", async () => {
    const id = await mapOwnerProject("/app/");
    expect(await listIds(owner)).toContain(id);
    expect(await listIds(outsider)).not.toContain(id);
  });

  it("should list no mappings for an organization without projects", async () => {
    const empty = bindTestRequest({
      app,
      headers: {
        cookie: owner.cookie,
        [ORGANIZATION_HEADER]: await createTestOrganization({ app, cookie: owner.cookie }),
      },
    });

    expect(await listIds({ request: empty })).toEqual([]);
  });

  it("should refuse to map a project of another organization", async () => {
    const response = await createMapping(
      {
        projectId: owner.projectId,
        repositoryId: outsiderRepositoryId,
        stackRoot: "/",
        sourceRoot: "",
      },
      outsider,
    );
    expect(response.statusCode).toBe(403);
  });

  it("should refuse to point at a repository of another organization", async () => {
    const response = await createMapping(
      {
        projectId: outsider.projectId,
        repositoryId: ownerRepositoryId,
        stackRoot: "/",
        sourceRoot: "",
      },
      outsider,
    );
    expect(response.statusCode).toBe(404);
    expect(response.json()).toMatchObject({ code: "REPOSITORY_NOT_FOUND" });
  });

  it.each([
    {
      action: "creating",
      send: async (stackRoot: string) =>
        createMapping({
          projectId: owner.projectId,
          repositoryId: ownerRepositoryId,
          stackRoot,
          sourceRoot: "",
        }),
    },
    {
      action: "moving",
      send: async (stackRoot: string) =>
        owner.request({
          method: "PATCH",
          url: `/api/v1/code-mappings/${await mapOwnerProject(`${stackRoot}moved/`)}`,
          payload: { repositoryId: ownerRepositoryId, stackRoot },
        }),
    },
  ])("should refuse $action a mapping onto a stack root already mapped", async ({ send }) => {
    const stackRoot = `/${crypto.randomUUID()}/`;
    await mapOwnerProject(stackRoot);

    const response = await send(stackRoot);

    expect(response.statusCode).toBe(409);
    expect(response.json()).toMatchObject({ code: "CODE_MAPPING_CONFLICT" });
  });

  it("should let only the owning organization change or remove a mapping", async () => {
    const id = await mapOwnerProject("/srv/");
    const url = `/api/v1/code-mappings/${id}`;
    const foreignUpdate = await outsider.request({
      method: "PATCH",
      url,
      payload: { sourceRoot: "hijacked/" },
    });
    const foreignRemove = await outsider.request({ method: "DELETE", url });
    const ownUpdate = await owner.request({
      method: "PATCH",
      url,
      payload: { sourceRoot: "apps/web/" },
    });
    const ownRemove = await owner.request({ method: "DELETE", url });
    expect([foreignUpdate.statusCode, foreignRemove.statusCode]).toEqual([404, 404]);
    expect(ownUpdate.json()).toMatchObject({ id, sourceRoot: "apps/web/" });
    expect(ownRemove.statusCode).toBe(200);
    expect(await listIds(owner)).not.toContain(id);
  });

  it("should rethrow database errors that are not unique conflicts", async () => {
    await expect(
      app.get(CodeMappingService).create({
        organizationId: owner.organizationId,
        userId: owner.userId,
        input: {
          projectId: "missing-project",
          repositoryId: ownerRepositoryId,
          stackRoot: "/missing/",
          sourceRoot: "",
        },
      }),
    ).rejects.not.toMatchObject({ response: { code: "CODE_MAPPING_CONFLICT" } });
  });
});
