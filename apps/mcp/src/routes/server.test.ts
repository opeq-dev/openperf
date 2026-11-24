import { afterAll, describe, expect, it } from "bun:test";

import { createCache } from "@openperf/server/cache";
import { ReadCache } from "@openperf/server/clickhouse";
import { createDatabase } from "@openperf/server/postgres";
import { MCP_READ_SCOPE, MCP_WRITE_SCOPE } from "@openperf/shared";

import { createServer } from "./server";

const read = () => Promise.resolve([]);

const server = createServer({
  clickhouse: { insert: () => Promise.resolve(), ping: () => Promise.resolve() },
  database: createDatabase({ url: "postgres://localhost:1/unused" }).database,
  isTrustedProxy: () => true,
  oauth: {
    authorizationServer: "https://api.test",
    resource: "https://mcp.test/mcp",
    verifyAccessToken: () => Promise.reject(new Error("JWKS is down")),
  },
  port: 0,
  postgres: () => Promise.resolve([]),
  rateLimitPerMinute: 0,
  redis: { send: () => Promise.resolve("PONG") },
  telemetry: {
    cache: new ReadCache({ cache: createCache({ namespace: "test" }), clickhouse: { read } }),
    clickhouse: { read },
  },
});

afterAll(async () => {
  await server.stop(true);
});

describe("mcp server", () => {
  it.each([
    { path: "/.well-known/oauth-protected-resource" },
    { path: "/.well-known/oauth-protected-resource/mcp" },
  ])("should describe the protected resource on $path", async ({ path }) => {
    const response = await fetch(new URL(path, server.url));

    expect(response.headers.get("access-control-allow-origin")).toBe("*");
    expect(await response.json()).toEqual({
      resource: "https://mcp.test/mcp",
      authorization_servers: ["https://api.test"],
      scopes_supported: [MCP_READ_SCOPE, MCP_WRITE_SCOPE],
      bearer_methods_supported: ["header"],
      resource_name: "OpenPerf",
    });
  });

  it("should report ready with its stores when a trusted client asks", async () => {
    const response = await fetch(new URL("/healthz", server.url));

    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      clickhouse: true,
      postgres: true,
      redis: true,
      status: "ok",
    });
  });

  it("should answer 404 when the path is unknown", async () => {
    const response = await fetch(new URL("/unknown", server.url));

    expect(response.status).toBe(404);
  });

  it("should answer an internal error without details when a route throws", async () => {
    const response = await fetch(new URL("/mcp", server.url), {
      headers: { authorization: "Bearer access-token" },
      method: "POST",
    });

    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({ code: "INTERNAL_ERROR", message: "Internal error" });
  });
});
