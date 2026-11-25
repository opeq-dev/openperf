import { describe, expect, it, onTestFinished } from "bun:test";

import { recordLogs } from "./libs/testing";
import { logRoutes } from "./log-routes";
import { logger } from "./logger";

interface ServeParams extends Omit<Parameters<typeof logRoutes>[0], "isTrustedProxy"> {
  trusted?: boolean;
}

const serve = ({ trusted = false, ...params }: ServeParams) => {
  const server = Bun.serve({
    port: 0,
    routes: logRoutes({ ...params, isTrustedProxy: () => trusted }),
    error: () => new Response(null, { status: 500 }),
  });
  onTestFinished(() => server.stop(true));

  return (method: string, headers?: HeadersInit) => {
    return fetch(new URL("/v1/logs", server.url), { method, ...(headers ? { headers } : {}) });
  };
};

describe("logRoutes", () => {
  it("should log a request with the route template", async () => {
    const readLogs = recordLogs();
    const request = serve({
      routes: { "/v1/logs": { POST: () => new Response(null, { status: 202 }) } },
    });

    await request("POST");

    expect(readLogs()).toMatchObject([
      { level: "info", msg: "POST /v1/logs 202", route: "/v1/logs" },
    ]);
  });

  it.each([
    { kind: "a method map", route: { OPTIONS: () => new Response(null, { status: 204 }) } },
    { kind: "a function", route: () => new Response(null, { status: 204 }) },
  ])("should not log preflight requests to $kind", async ({ route }) => {
    const readLogs = recordLogs();
    const request = serve({ routes: { "/v1/logs": route } });

    await request("OPTIONS");

    expect(readLogs()).toHaveLength(0);
  });

  it("should log a failed request as an error", async () => {
    const readLogs = recordLogs();
    const request = serve({
      routes: {
        "/v1/logs": () => {
          throw new Error("boom");
        },
      },
    });

    expect((await request("POST")).status).toBe(500);
    expect(readLogs()).toMatchObject([
      {
        level: "error",
        status: 500,
        err: { message: "boom" },
      },
    ]);
  });

  it("should log requests that did not fail at the configured level", async () => {
    const readLogs = recordLogs();
    const request = serve({
      routes: { "/v1/logs": () => new Response(null, { status: 429 }) },
      level: "debug",
    });

    await request("GET");

    expect(readLogs()).toMatchObject([{ level: "debug", status: 429 }]);
  });

  it.each([
    { trusted: true, kept: true },
    { trusted: false, kept: false },
  ])(
    "should keep the request id header only from a trusted proxy when trusted is $trusted",
    async ({ trusted, kept }) => {
      const readLogs = recordLogs();
      const request = serve({
        routes: { "/v1/logs": () => new Response(null, { status: 202 }) },
        trusted,
      });

      await request("POST", { "x-request-id": "proxy-request-1" });

      expect(readLogs()[0]?.requestId === "proxy-request-1").toBe(kept);
    },
  );

  it("should skip writing a route log when its level is disabled", async () => {
    const readLogs = recordLogs();
    logger.level = "warn";
    const request = serve({
      routes: { "/v1/logs": () => new Response(null, { status: 200 }) },
      level: "debug",
    });

    expect((await request("GET")).status).toBe(200);
    expect(readLogs()).toHaveLength(0);
  });
});
