import { createCache } from "@openperf/server/cache";
import { ReadCache } from "@openperf/server/clickhouse";
import { createDatabase } from "@openperf/server/postgres";
import { describe, expect, it, vi } from "vite-plus/test";

import { mcpRoute, type McpRouteDeps } from "./mcp-route";

const read = () => Promise.resolve([]);

const createDeps = (count: number): McpRouteDeps => ({
  clickhouse: { insert: () => Promise.resolve() },
  database: createDatabase({ url: "postgres://localhost:1/unused" }).database,
  isTrustedProxy: () => false,
  oauth: {
    authorizationServer: "https://api.test",
    resource: "https://mcp.test/mcp",
    verifyAccessToken: vi.fn<McpRouteDeps["oauth"]["verifyAccessToken"]>(() =>
      Promise.resolve(null),
    ),
  },
  rateLimitPerMinute: 1,
  redis: { send: () => Promise.resolve([count, 60_000]) },
  telemetry: {
    cache: new ReadCache({ cache: createCache({ namespace: "test" }), clickhouse: { read } }),
    clickhouse: { read },
  },
});

const send = (deps: McpRouteDeps, address: null | string) => {
  return mcpRoute(deps)(
    new Request("https://mcp.test/mcp", {
      method: "POST",
      headers: { authorization: "Bearer not-a-real-token" },
    }),
    { requestIP: () => (address ? { address, family: "IPv4", port: 1 } : null) },
  );
};

describe("mcpRoute", () => {
  it("should turn away an address over its limit before checking its token", async () => {
    const deps = createDeps(2);
    const response = await send(deps, "10.0.0.1");
    expect(response.status).toBe(429);
    expect(response.headers.get("retry-after")).toBe("60");
    expect(deps.oauth.verifyAccessToken).not.toHaveBeenCalled();
  });

  it("should check the token of an address within its limit", async () => {
    const deps = createDeps(1);
    expect((await send(deps, "10.0.0.1")).status).toBe(401);
    expect(deps.oauth.verifyAccessToken).toHaveBeenCalledWith("not-a-real-token");
  });

  it("should point an unauthenticated client at the resource metadata", async () => {
    const response = await send(createDeps(1), "10.0.0.1");

    expect(response.status).toBe(401);
    expect(response.headers.get("www-authenticate")).toBe(
      'Bearer resource_metadata="https://mcp.test/.well-known/oauth-protected-resource/mcp"',
    );
    expect(await response.json()).toMatchObject({ code: "API_TOKEN_INVALID" });
  });

  it("should skip the address limit when the client address is unknown", async () => {
    const deps = createDeps(2);
    expect((await send(deps, null)).status).toBe(401);
    expect(deps.oauth.verifyAccessToken).toHaveBeenCalledOnce();
  });
});
