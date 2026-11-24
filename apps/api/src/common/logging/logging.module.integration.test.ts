import { recordLogs } from "@openperf/server/logging/testing";
import { DrizzleQueryError } from "drizzle-orm";
import { afterAll, describe, expect, it } from "vite-plus/test";

import { createApp } from "../../create-app";
import { createTestApp, createTestEnvironment, createTestTenant } from "../../testing";

const app = await createTestApp();
const tenant = await createTestTenant(app);

afterAll(() => app.close());

describe("LoggingModule", () => {
  it("should log an authenticated request with its organization and user", async () => {
    const readLogs = recordLogs();

    const response = await tenant.request({ url: "/api/v1/projects?limit=5" });

    expect(response.statusCode).toBe(200);
    expect(readLogs()).toMatchObject([
      {
        level: "info",
        module: "http",
        msg: "GET /api/v1/projects 200",
        method: "GET",
        path: "/api/v1/projects",
        status: 200,
        organizationId: tenant.organizationId,
        userId: tenant.userId,
      },
    ]);
  });

  it("should keep the request id a proxy sent in the log and the error body", async () => {
    const readLogs = recordLogs();

    const response = await app.inject({
      method: "GET",
      url: "/api/v1/projects",
      headers: { "x-request-id": "proxy-request-1" },
    });

    expect(response.json()).toMatchObject({ requestId: "proxy-request-1" });
    expect(readLogs()).toMatchObject([{ status: 401, requestId: "proxy-request-1" }]);
  });

  it("should replace a request id sent by a client outside the trusted proxies", async () => {
    const readLogs = recordLogs();

    const response = await app.inject({
      method: "GET",
      url: "/api/v1/projects",
      headers: { "x-request-id": "forged-request-1" },
      remoteAddress: "203.0.113.7",
    });
    const { requestId } = response.json<{ requestId: string }>();

    expect(requestId).not.toBe("forged-request-1");
    expect(readLogs()).toMatchObject([{ requestId }]);
  });

  it("should log the error of a route registered outside Nest", async () => {
    const raw = await createApp(createTestEnvironment());
    raw
      .getHttpAdapter()
      .getInstance()
      .get("/raw-failure", () => {
        throw new Error("auth handler failed");
      });
    await raw.init();
    const readLogs = recordLogs();

    const response = await raw.inject({ method: "GET", url: "/raw-failure" });
    await raw.close();

    expect(response.statusCode).toBe(500);
    expect(readLogs().find((record) => record.module === "http")).toMatchObject({
      level: "error",
      path: "/raw-failure",
      status: 500,
      err: { message: "auth handler failed" },
    });
  });

  it("should hide the query values of a failed request", async () => {
    const raw = await createApp(createTestEnvironment());
    raw
      .getHttpAdapter()
      .getInstance()
      .get("/query-failure", () => {
        throw new DrizzleQueryError('insert into "users" ("email") values ($1)', [
          "ada@example.com",
        ]);
      });
    await raw.init();
    const readLogs = recordLogs();

    await raw.inject({ method: "GET", url: "/query-failure" });
    await raw.close();

    expect(readLogs().find((record) => record.module === "http")).toMatchObject({
      err: {
        message: 'Failed query: insert into "users" ("email") values ($1)\nparams: [REDACTED]',
      },
    });
    expect(JSON.stringify(readLogs())).not.toContain("ada@example.com");
  });
});
