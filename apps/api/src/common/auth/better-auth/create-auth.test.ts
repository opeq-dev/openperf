import { afterAll, describe, expect, it, vi } from "bun:test";

import { createDatabase } from "@openperf/server/postgres";

import type { Environment } from "../../../config";
import { createTestEnvironment } from "../../../testing";
import { createAuth } from "./create-auth";

const { client, database } = createDatabase({ url: "postgresql://test:test@127.0.0.1:1/test" });

afterAll(() => client.close());

const buildAuth = (overrides: Partial<Environment>) =>
  createAuth({
    cache: { delete: vi.fn() },
    clickhouse: { command: vi.fn(), insert: vi.fn() },
    database,
    environment: { ...createTestEnvironment(), ...overrides },
    images: { deleteAll: vi.fn() },
    jobs: { send: vi.fn() },
  });

describe("createAuth", () => {
  it.each<{ name: string; overrides: Partial<Environment>; providers: string[] }>([
    { name: "no provider", overrides: {}, providers: [] },
    {
      name: "a client id without a secret",
      overrides: { AUTH_GITHUB_CLIENT_ID: "github", AUTH_GOOGLE_CLIENT_ID: "google" },
      providers: [],
    },
    {
      name: "GitHub and Google",
      overrides: {
        AUTH_GITHUB_CLIENT_ID: "github",
        AUTH_GITHUB_CLIENT_SECRET: "github-secret",
        AUTH_GOOGLE_CLIENT_ID: "google",
        AUTH_GOOGLE_CLIENT_SECRET: "google-secret",
      },
      providers: ["github", "google"],
    },
  ])("should list the sign-in providers for $name", async ({ overrides, providers }) => {
    expect(await buildAuth(overrides).api.getAuthMethods()).toEqual({
      socialProviders: providers,
    });
  });

  it.each([
    { name: "set", domain: "openperf.test", expected: "openperf.test" },
    { name: "missing", domain: undefined, expected: undefined },
  ])("should scope the session cookie to the cookie domain when it is $name", async (params) => {
    const context = await buildAuth({ BETTER_AUTH_COOKIE_DOMAIN: params.domain }).$context;

    expect(context.authCookies.sessionToken.attributes.domain).toBe(params.expected);
  });

  it.each([
    { env: "production", origin: "https://api.openperf.test", expected: true },
    { env: "production", origin: "http://localhost:4000", expected: false },
    { env: "development", origin: "https://api.openperf.test", expected: false },
  ] as const)(
    "should mark the session cookie secure $expected in $env when the API is at $origin",
    async ({ env, origin, expected }) => {
      const context = await buildAuth({ NODE_ENV: env, API_ORIGIN: origin }).$context;

      expect(context.authCookies.sessionToken.attributes.secure).toBe(expected);
    },
  );
});
