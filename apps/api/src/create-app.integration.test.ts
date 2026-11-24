import { afterAll, describe, expect, it } from "bun:test";

import { createApp } from "./create-app";
import {
  createTestApp,
  createTestEnvironment,
  postTestAuth,
  requestSignInCode,
  signUpTestUser,
} from "./testing";

const app = await createTestApp();
const production = await createApp({
  ...createTestEnvironment(),
  NODE_ENV: "production",
  RATE_LIMIT_MAX: 2,
  RATE_LIMIT_WINDOW_MS: 60_000,
});
await production.init();
await production.getHttpAdapter().getInstance().ready();

afterAll(async () => {
  await app.close();
  await production.close();
});

const randomAddress = () => `10.${crypto.getRandomValues(new Uint8Array(3)).join(".")}`;

describe("createApp", () => {
  it("should answer the liveness probe without authentication", async () => {
    const response = await app.inject({ method: "GET", url: "/health/live" });
    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ status: "ok" });
  });

  it("should report ready once postgres and clickhouse answer", async () => {
    const response = await app.inject({ method: "GET", url: "/health/ready" });
    expect(response.json()).toEqual({ status: "ok" });
  });

  it("should reject an anonymous request with the api error contract", async () => {
    const response = await app.inject({ method: "GET", url: "/api/v1/projects" });
    const body = response.json<{ code: string; message: string; requestId: string }>();
    expect(response.statusCode).toBe(401);
    expect(body.code).toBe("AUTHENTICATION_REQUIRED");
    expect(body.message).not.toBe("");
    expect(body.requestId).not.toBe("");
  });

  it.each([
    { name: "outside production", target: app, url: "/openapi.json", status: 200 },
    { name: "in production", target: production, url: "/openapi.json", status: 404 },
    {
      name: "outside production",
      target: app,
      url: "/api/auth/open-api/generate-schema",
      status: 200,
    },
    {
      name: "in production",
      target: production,
      url: "/api/auth/open-api/generate-schema",
      status: 404,
    },
  ])("should answer $status for $url $name", async ({ target, url, status }) => {
    expect((await target.inject({ method: "GET", url })).statusCode).toBe(status);
  });

  it("should keep every cookie better-auth sets on sign-in", async () => {
    const { email } = await signUpTestUser(app);
    const remoteAddress = randomAddress();
    const response = await postTestAuth({
      app,
      path: "/sign-in/email-otp",
      remoteAddress,
      payload: { email, otp: await requestSignInCode({ app, email, remoteAddress }) },
    });

    expect(response.cookies.map((cookie) => cookie.name)).toEqual(
      expect.arrayContaining(["better-auth.session_token", "better-auth.last_used_login_method"]),
    );
  });

  it("should hand a plain text body to better-auth, which accepts only JSON", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/api/auth/sign-out",
      headers: { "content-type": "text/plain", origin: "http://localhost:3000" },
      payload: "sign me out",
    });

    expect(response.statusCode).toBe(415);
    expect(response.json()).toMatchObject({ code: "UNSUPPORTED_MEDIA_TYPE" });
  });

  it.each([
    "/.well-known/oauth-authorization-server",
    "/.well-known/oauth-authorization-server/api/auth",
    "/.well-known/openid-configuration/api/auth",
  ])("should serve the authorization server metadata at %s", async (url) => {
    const response = await app.inject({ method: "GET", url });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({ issuer: "http://localhost:4000/api/auth" });
  });

  it.each(["http://localhost:3000", "https://evil.test"])(
    "should allow only the dashboard origin with credentials for a request from %s",
    async (origin) => {
      const response = await app.inject({
        method: "OPTIONS",
        url: "/api/v1/projects",
        headers: { origin, "access-control-request-method": "GET" },
      });

      expect(response.headers).toMatchObject({
        "access-control-allow-origin": "http://localhost:3000",
        "access-control-allow-credentials": "true",
      });
    },
  );

  it("should rate limit only /api/v1/ routes in production", async () => {
    const remoteAddress = randomAddress();
    const statuses = await Array.fromAsync(
      [1, 2, 3],
      async () =>
        (await production.inject({ method: "GET", url: "/health/live", remoteAddress })).statusCode,
    );
    const limited = await Array.fromAsync([1, 2, 3], () =>
      production.inject({ method: "GET", url: "/api/v1/projects", remoteAddress }),
    );

    expect(statuses).toEqual([200, 200, 200]);
    expect(limited.map((response) => response.statusCode)).toEqual([401, 401, 429]);
    expect(limited.at(-1)?.json()).toMatchObject({ code: "RATE_LIMITED" });
  });
});
