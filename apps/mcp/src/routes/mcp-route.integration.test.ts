import { afterAll, describe, expect, it } from "bun:test";

import { seedTestTelemetry } from "@openperf/seeder/testing";
import { createCache } from "@openperf/server/cache";
import { ReadCache } from "@openperf/server/clickhouse";
import {
  errorGroup,
  organizationSetting,
  release,
  releaseProject,
} from "@openperf/server/postgres";
import {
  createTestClickhouse,
  createTestDatabase,
  insertTestProject,
} from "@openperf/server/testing";
import { MCP_READ_SCOPE, MCP_WRITE_SCOPE } from "@openperf/shared";
import { RedisClient } from "bun";
import { eq } from "drizzle-orm";
import { z } from "zod";

import {
  insertTestApiToken,
  insertTestMember,
  TEST_MCP_CLICKHOUSE_DATABASE,
  TEST_MCP_DATABASE_URL,
  TEST_MCP_REDIS_URL,
} from "../testing";
import type { VerifyAccessToken } from "../types";
import { mcpRoute, type McpRouteDeps } from "./mcp-route";

const { client, database } = createTestDatabase(TEST_MCP_DATABASE_URL);
const clickhouse = createTestClickhouse(TEST_MCP_CLICKHOUSE_DATABASE);
const redis = new RedisClient(TEST_MCP_REDIS_URL);

const insertTenant = async () => {
  const organizationId = await insertTestProject(database);

  await database.insert(organizationSetting).values({ organizationId, mcpEnabled: true });

  return organizationId;
};

const own = await insertTenant();
const other = await insertTenant();
const ownerId = await insertTestMember({ database, organizationId: own, role: "owner" });
const memberId = await insertTestMember({ database, organizationId: own, role: "member" });
const readToken = (await insertTestApiToken({ database, organizationId: own, scope: "read" }))
  .token;
const writeToken = (await insertTestApiToken({ database, organizationId: own, scope: "write" }))
  .token;
const otherToken = (await insertTestApiToken({ database, organizationId: other, scope: "read" }))
  .token;
const otherSeed = await seedTestTelemetry({ clickhouse, database, projectId: other });
const otherGroupId = otherSeed.groupId;
const [otherRelease] = await database
  .insert(release)
  .values({ organizationId: other, version: "1.0.0" })
  .returning({ id: release.id });

if (!otherRelease) {
  throw new Error("Expected a release");
}

await database
  .insert(releaseProject)
  .values({ releaseId: otherRelease.id, projectId: other, version: "1.0.0" });
const otherTraceId = otherSeed.traceId;

afterAll(async () => {
  redis.close();
  await Promise.all([client.close(), clickhouse.close()]);
});

const claims: Record<string, Awaited<ReturnType<VerifyAccessToken>>> = {
  owner: {
    userId: ownerId,
    clientId: "client",
    organizationId: own,
    scopes: [MCP_READ_SCOPE, MCP_WRITE_SCOPE],
  },
  member: {
    userId: memberId,
    clientId: "client",
    organizationId: own,
    scopes: [MCP_READ_SCOPE, MCP_WRITE_SCOPE],
  },
};

const createRoute = (rateLimitPerMinute = 0) => {
  const deps: McpRouteDeps = {
    clickhouse,
    database,
    isTrustedProxy: () => false,
    oauth: {
      authorizationServer: "https://api.test",
      resource: "https://mcp.test/mcp",
      verifyAccessToken: (token) => Promise.resolve(claims[token] ?? null),
    },
    rateLimitPerMinute,
    redis,
    telemetry: {
      cache: new ReadCache({
        cache: createCache({ namespace: crypto.randomUUID() }),
        clickhouse,
      }),
      clickhouse,
    },
  };

  return mcpRoute(deps);
};

const route = createRoute();

interface SendParams {
  body: Record<string, unknown>;
  handle?: ReturnType<typeof mcpRoute>;
  headers?: Record<string, string>;
  token: string;
}

const send = ({ body, handle = route, headers, token }: SendParams) =>
  handle(
    new Request("https://mcp.test/mcp", {
      method: "POST",
      headers: {
        authorization: `Bearer ${token}`,
        "content-type": "application/json",
        accept: "application/json, text/event-stream",
        ...headers,
      },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, ...body }),
    }),
    { requestIP: () => null },
  );

const readResult = async (response: Response) =>
  z.object({ result: z.record(z.string(), z.unknown()) }).parse(await response.json()).result;

interface CallToolParams {
  args?: Record<string, unknown>;
  name: string;
  token: string;
}

const callTool = async ({ args = {}, name, token }: CallToolParams) =>
  z
    .object({
      isError: z.boolean().optional(),
      content: z.array(z.object({ text: z.string() })),
      structuredContent: z.record(z.string(), z.unknown()).optional(),
    })
    .parse(
      await readResult(
        await send({ token, body: { method: "tools/call", params: { name, arguments: args } } }),
      ),
    );

const listTools = async (token: string) =>
  z
    .object({ tools: z.array(z.object({ name: z.string() })) })
    .parse(await readResult(await send({ token, body: { method: "tools/list" } })))
    .tools.map((tool) => tool.name);

describe("mcpRoute", () => {
  it("should answer a tool call with one JSON response once the tool has run", async () => {
    const response = await send({ token: readToken, body: { method: "tools/list" } });

    expect(response.headers.get("content-type")).toBe("application/json");
    expect(await readResult(response)).toHaveProperty("tools");
  });

  it("should serve a request of the 2026 protocol revision", async () => {
    const response = await send({
      token: readToken,
      headers: { "mcp-protocol-version": "2026-07-28", "mcp-method": "tools/list" },
      body: {
        method: "tools/list",
        params: {
          _meta: {
            "io.modelcontextprotocol/protocolVersion": "2026-07-28",
            "io.modelcontextprotocol/clientInfo": { name: "test", version: "1.0.0" },
            "io.modelcontextprotocol/clientCapabilities": {},
          },
        },
      },
    });

    expect(await readResult(response)).toHaveProperty("tools");
  });

  it("should refuse a legacy request that is not a POST", async () => {
    const response = await route(
      new Request("https://mcp.test/mcp", {
        method: "GET",
        headers: { authorization: `Bearer ${readToken}`, accept: "text/event-stream" },
      }),
      { requestIP: () => null },
    );

    expect(response.status).toBe(405);
  });

  it("should refuse an organization with the MCP server turned off", async () => {
    const organizationId = await insertTestProject(database);
    const { token } = await insertTestApiToken({ database, organizationId, scope: "read" });
    const response = await send({ token, body: { method: "tools/list" } });

    expect(response.status).toBe(403);
    expect(await response.json()).toMatchObject({ code: "MCP_DISABLED" });
  });

  it("should limit each principal to its own request budget", async () => {
    const limited = createRoute(1);
    const { token } = await insertTestApiToken({ database, organizationId: own, scope: "read" });

    expect((await send({ token, body: { method: "tools/list" }, handle: limited })).status).toBe(
      200,
    );
    expect(
      (await send({ token: writeToken, body: { method: "tools/list" }, handle: limited })).status,
    ).toBe(200);

    const response = await send({ token, body: { method: "tools/list" }, handle: limited });

    expect(response.status).toBe(429);
    expect(response.headers.get("retry-after")).toBe("60");
  });

  it.each([
    { name: "list_error_groups" },
    { name: "list_traces" },
    { name: "list_logs" },
    { name: "list_releases" },
  ])("should refuse $name for projects of another organization", async ({ name }) => {
    expect(await callTool({ token: writeToken, name, args: { projectIds: [own, other] } })).toEqual(
      {
        isError: true,
        content: [
          expect.objectContaining({ text: "One or more projects are outside this organization" }),
        ],
      },
    );
  });

  it.each([
    { name: "list_error_groups", item: { id: otherGroupId } },
    { name: "list_traces", item: { traceId: otherTraceId } },
    { name: "list_releases", item: { id: otherRelease.id } },
  ])("should list the organization's own data with $name", async ({ name, item }) => {
    expect(
      await callTool({ token: otherToken, name, args: { projectIds: [other] } }),
    ).toMatchObject({ structuredContent: { data: [expect.objectContaining(item)] } });
  });

  it("should list releases of every project when no project is given", async () => {
    expect(await callTool({ token: otherToken, name: "list_releases" })).toMatchObject({
      structuredContent: { data: [expect.objectContaining({ id: otherRelease.id })], total: 1 },
    });
  });

  it("should list the organization's audit events to an owner", async () => {
    expect(await callTool({ token: "owner", name: "list_audit_events" })).toMatchObject({
      structuredContent: { data: expect.any(Array) },
    });
  });

  it.each([
    { name: "get_error_group", args: { id: otherGroupId }, message: "Error group not found" },
    { name: "list_error_events", args: { id: otherGroupId }, message: "Error group not found" },
    { name: "get_trace", args: { traceId: otherTraceId }, message: "Trace not found" },
    { name: "get_release", args: { id: otherRelease.id }, message: "Release not found" },
  ])("should hide another organization's data from $name", async ({ name, args, message }) => {
    expect(await callTool({ token: otherToken, name, args })).not.toMatchObject({ isError: true });
    expect(await callTool({ token: writeToken, name, args })).toEqual({
      isError: true,
      content: [expect.objectContaining({ text: message })],
    });
  });

  it("should leave another organization's error group unchanged", async () => {
    expect(
      await callTool({
        token: writeToken,
        name: "update_error_group_status",
        args: { ids: [otherGroupId], status: "resolved" },
      }),
    ).toMatchObject({ structuredContent: { data: [], notFoundIds: [otherGroupId] } });

    const [row] = await database
      .select({ status: errorGroup.status })
      .from(errorGroup)
      .where(eq(errorGroup.id, otherGroupId));

    expect(row?.status).toBe("unresolved");
  });

  it("should change the status of the organization's own error group", async () => {
    const [group] = await database
      .insert(errorGroup)
      .values({
        projectId: own,
        fingerprint: crypto.randomUUID(),
        type: "TypeError",
        message: "boom",
        level: "error",
        platform: "browser",
        status: "unresolved",
        firstSeenAt: new Date("2026-10-01T00:00:00.000Z"),
      })
      .returning({ id: errorGroup.id });

    expect(
      await callTool({
        token: writeToken,
        name: "update_error_group_status",
        args: { ids: [group?.id], status: "resolved" },
      }),
    ).toMatchObject({
      structuredContent: {
        data: [expect.objectContaining({ id: group?.id, status: "resolved" })],
        notFoundIds: [],
      },
    });
  });

  it("should list only the projects of the token's organization", async () => {
    expect(await callTool({ token: readToken, name: "list_projects" })).toMatchObject({
      structuredContent: { data: [expect.objectContaining({ id: own })] },
    });
  });

  it.each([
    { principal: "a read API token", token: readToken, write: false, audit: false },
    { principal: "a write API token", token: writeToken, write: true, audit: false },
    { principal: "an owner", token: "owner", write: true, audit: true },
    { principal: "a member", token: "member", write: true, audit: false },
  ])("should offer $principal only the tools it may use", async ({ token, write, audit }) => {
    const tools = await listTools(token);

    expect(tools.includes("update_error_group_status")).toBe(write);
    expect(tools.includes("list_audit_events")).toBe(audit);
  });
});
