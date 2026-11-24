import { afterAll, afterEach, describe, expect, it, vi } from "bun:test";

import type { RateLimiter } from "@openperf/server/http";
import { resolveProjectKey } from "@openperf/server/ingest";
import { project } from "@openperf/server/postgres";
import { createTestDatabase } from "@openperf/server/testing";

import { ORGANIZATION_HEADER } from "../../common/auth";
import {
  bindTestRequest,
  createTestApp,
  createTestOrganization,
  createTestTenant,
  TEST_API_DATABASE_URL,
} from "../../testing";
import { DemoProjectLimiter } from "./constants";

const app = await createTestApp();
const { client, database } = createTestDatabase(TEST_API_DATABASE_URL);

afterEach(() => {
  vi.restoreAllMocks();
});

afterAll(async () => {
  await app.close();
  await client.close();
});

const first = await createTestTenant(app);
const second = await createTestTenant(app);

const createEmptyOrganization = async () => {
  const owner = await createTestTenant(app);
  const organizationId = await createTestOrganization({ app, cookie: owner.cookie });

  return {
    organizationId,
    request: bindTestRequest({
      app,
      headers: { cookie: owner.cookie, [ORGANIZATION_HEADER]: organizationId },
    }),
  };
};

describe("projects api", () => {
  it("should list only the projects of the selected organization", async () => {
    const response = await first.request({ url: "/api/v1/projects" });
    expect(response.json<{ id: string }[]>().map((item) => item.id)).toEqual([first.projectId]);
  });

  it("should let the owner rename their project", async () => {
    const response = await first.request({
      method: "PATCH",
      url: `/api/v1/projects/${first.projectId}`,
      payload: { name: "Storefront v2" },
    });
    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({ id: first.projectId, name: "Storefront v2" });
  });

  it("should give a new project the next color nobody in the organization uses", async () => {
    const response = await second.request({
      method: "POST",
      url: "/api/v1/projects",
      payload: { name: "Checkout", type: "node" },
    });
    expect(response.statusCode).toBe(201);
    expect(response.json()).toMatchObject({ color: "orange" });
  });

  it("should create a project in the color it was given", async () => {
    const response = await second.request({
      method: "POST",
      url: "/api/v1/projects",
      payload: { name: "Billing", type: "node", color: "teal" },
    });
    expect(response.statusCode).toBe(201);
    expect(response.json()).toMatchObject({ color: "teal" });
  });

  it("should keep only the distinct origins of the allowed URLs", async () => {
    const response = await first.request({
      method: "PATCH",
      url: `/api/v1/projects/${first.projectId}`,
      payload: {
        allowedOrigins: [
          "https://shop.test/checkout",
          "https://shop.test",
          "http://localhost:3000/",
        ],
      },
    });
    expect(response.json()).toMatchObject({
      allowedOrigins: ["https://shop.test", "http://localhost:3000"],
    });
  });

  it("should let the owner change the project color", async () => {
    const response = await first.request({
      method: "PATCH",
      url: `/api/v1/projects/${first.projectId}`,
      payload: { color: "teal" },
    });
    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({ id: first.projectId, color: "teal" });
  });

  it("should keep the project's own list of filtered query parameters and hand it to the intake", async () => {
    const response = await first.request({
      method: "PATCH",
      url: `/api/v1/projects/${first.projectId}`,
      payload: { filteredQueryParams: ["Invite", "invite", "ticket"] },
    });
    const { dsn } = response.json<{ dsn: string }>();

    expect(response.json()).toMatchObject({ filteredQueryParams: ["invite", "ticket"] });
    expect(await resolveProjectKey(database, dsn)).toMatchObject({
      filteredQueryParams: ["invite", "ticket"],
    });
  });

  it("should keep the inbound filters a project leaves on and hand them to the intake", async () => {
    const response = await first.request({
      method: "PATCH",
      url: `/api/v1/projects/${first.projectId}`,
      payload: { inboundFilters: ["web_crawlers", "browser_extensions", "web_crawlers"] },
    });
    const { dsn } = response.json<{ dsn: string }>();

    expect(response.json()).toMatchObject({
      inboundFilters: ["web_crawlers", "browser_extensions"],
    });
    expect(await resolveProjectKey(database, dsn)).toMatchObject({
      inboundFilters: ["web_crawlers", "browser_extensions"],
    });
  });

  it("should go back to the recommended filter when the list is cleared", async () => {
    const response = await first.request({
      method: "PATCH",
      url: `/api/v1/projects/${first.projectId}`,
      payload: { filteredQueryParams: null },
    });

    expect(response.json()).toMatchObject({ filteredQueryParams: null });
  });

  it.each([{ method: "PATCH", payload: { name: "Hijacked" } }, { method: "DELETE" }] as const)(
    "should refuse to $method a project of another organization",
    async (route) => {
      const response = await second.request({
        ...route,
        url: `/api/v1/projects/${first.projectId}`,
      });
      expect(response.statusCode).toBe(403);
    },
  );

  it("should delete a project and queue the cleanup of its telemetry", async () => {
    const owner = await createTestTenant(app);
    const response = await owner.request({
      method: "DELETE",
      url: `/api/v1/projects/${owner.projectId}`,
    });
    expect(response.statusCode).toBe(200);

    const jobs = await client<{ data: { projectId: string } }[]>`
      SELECT data FROM pgboss.job WHERE name = 'project-cleanup' AND data->>'projectId' = ${owner.projectId}
    `;
    expect(jobs).toHaveLength(1);
  });

  it("should create a demo project per service in an organization without projects", async () => {
    const empty = (await createEmptyOrganization()).request;
    const created = await empty({ method: "POST", url: "/api/v1/projects/demo" });
    expect(created.statusCode).toBe(201);
    const projects = created.json<{ demo: string; organizationId: string; slug: string }[]>();
    expect(projects.map((item) => [item.slug, item.demo])).toEqual(
      ["web", "api", "orders", "payments", "inventory", "worker"].map((slug) => [slug, "seeding"]),
    );

    const jobs = await client<{ data: { organizationId: string } }[]>`
      SELECT data FROM pgboss.job WHERE name = 'demo-project-seed' AND data->>'organizationId' = ${projects[0]?.organizationId ?? ""}
    `;
    expect(jobs).toHaveLength(1);

    const repeated = await empty({ method: "POST", url: "/api/v1/projects/demo" });
    expect(repeated.statusCode).toBe(409);
    expect(repeated.json()).toMatchObject({ code: "ORGANIZATION_HAS_PROJECTS" });
  });

  it("should refuse demo projects to a user who created too many", async () => {
    vi.spyOn(app.get<RateLimiter>(DemoProjectLimiter), "consume").mockResolvedValue(60_000);
    const { request } = await createEmptyOrganization();
    const response = await request({ method: "POST", url: "/api/v1/projects/demo" });
    expect(response.statusCode).toBe(429);
    expect(response.json()).toMatchObject({ code: "DEMO_PROJECT_RATE_LIMITED" });
  });

  it("should refuse demo projects when a project with a demo slug appears meanwhile", async () => {
    const { organizationId, request } = await createEmptyOrganization();
    vi.spyOn(app.get<RateLimiter>(DemoProjectLimiter), "consume").mockImplementation(async () => {
      await database.insert(project).values({
        id: crypto.randomUUID(),
        organizationId,
        name: "Web",
        slug: "web",
        type: "js",
        color: "blue",
        dsn: crypto.randomUUID(),
      });
      return null;
    });
    const response = await request({ method: "POST", url: "/api/v1/projects/demo" });
    expect(response.statusCode).toBe(409);
    expect(response.json()).toMatchObject({ code: "ORGANIZATION_HAS_PROJECTS" });
  });

  it("should refuse a demo project in an organization with projects", async () => {
    const response = await first.request({ method: "POST", url: "/api/v1/projects/demo" });
    expect(response.statusCode).toBe(409);
    expect(response.json()).toMatchObject({ code: "ORGANIZATION_HAS_PROJECTS" });
  });

  it("should refuse to change a project from another organization of the same owner", async () => {
    const owner = await createTestTenant(app);
    const response = await bindTestRequest({
      app,
      headers: {
        cookie: owner.cookie,
        [ORGANIZATION_HEADER]: await createTestOrganization({ app, cookie: owner.cookie }),
      },
    })({ method: "PATCH", url: `/api/v1/projects/${owner.projectId}`, payload: { name: "Moved" } });
    expect(response.statusCode).toBe(403);
    expect(response.json()).toMatchObject({ code: "PROJECT_ACCESS_DENIED" });
  });

  it("should reject an invalid body with the validation error contract", async () => {
    const response = await first.request({
      method: "POST",
      url: "/api/v1/projects",
      payload: { name: "", type: "cobol" },
    });
    const body = response.json<{ code: string; details: unknown; requestId: string }>();
    expect(response.statusCode).toBe(400);
    expect(body.code).toBe("VALIDATION_ERROR");
    expect(body.details).toBeNull();
    expect(body.requestId).not.toBe("");
  });
});
