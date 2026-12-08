import { describe, expect, it } from "bun:test";

import type { SignIn } from "../../types";
import { buildEnvFile } from "./build-env-file";

const secrets = {
  authSecret: "auth-secret",
  clickhousePassword: "clickhouse-password",
  integrationsKey: "integrations-key",
  postgresPassword: "postgres-password",
  storageSecret: "storage-secret",
};

const resend: SignIn = { method: "resend", apiKey: "re_1", from: "OpenPerf <alerts@example.com>" };

const build = (signIn: SignIn) => {
  return buildEnvFile({
    answers: { site: { kind: "domain", domain: "perf.example.com" }, signIn },
    preset: "prod",
    secrets,
  });
};

describe("buildEnvFile", () => {
  it("should derive every origin and the cookie domain from the dashboard domain", () => {
    expect(build(resend).split("\n")).toEqual(
      expect.arrayContaining([
        "OPENPERF_PRESET=prod",
        "APP_DASHBOARD_ORIGIN=https://perf.example.com",
        "API_ORIGIN=https://api.perf.example.com",
        "INGEST_ORIGIN=https://ingest.perf.example.com",
        "MCP_ORIGIN=https://mcp.perf.example.com",
        "BETTER_AUTH_COOKIE_DOMAIN=.perf.example.com",
        "POSTGRES_PASSWORD=postgres-password",
      ]),
    );
  });

  it("should point every origin at a localhost port and leave out the cookie domain for a local install", () => {
    const lines = buildEnvFile({
      answers: { site: { kind: "local" }, signIn: { method: "log" } },
      preset: "dev",
      secrets,
    }).split("\n");

    expect(lines).toEqual(
      expect.arrayContaining([
        "APP_DASHBOARD_ORIGIN=http://localhost:3000",
        "API_ORIGIN=http://localhost:4000",
        "INGEST_ORIGIN=http://localhost:4100",
        "MCP_ORIGIN=http://localhost:4500",
      ]),
    );
    expect(lines.filter((line) => line.startsWith("BETTER_AUTH_COOKIE_DOMAIN="))).toEqual([]);
  });

  it.each([
    {
      name: "Resend",
      signIn: resend,
      lines: ["RESEND_API_KEY='re_1'", "EMAIL_FROM='OpenPerf <alerts@example.com>'"],
    },
    {
      name: "GitHub",
      signIn: { method: "github", clientId: "id", clientSecret: "secret" },
      lines: ["AUTH_GITHUB_CLIENT_ID='id'", "AUTH_GITHUB_CLIENT_SECRET='secret'"],
    },
    {
      name: "Google",
      signIn: { method: "google", clientId: "id", clientSecret: "secret" },
      lines: ["AUTH_GOOGLE_CLIENT_ID='id'", "AUTH_GOOGLE_CLIENT_SECRET='secret'"],
    },
    { name: "log", signIn: { method: "log" }, lines: ["EMAIL_DELIVERY=log"] },
    {
      name: "a value with quotes, $ and #",
      signIn: { method: "github", clientId: "id", clientSecret: "it's $HOME #1" },
      lines: ["AUTH_GITHUB_CLIENT_ID='id'", String.raw`AUTH_GITHUB_CLIENT_SECRET='it\'s $HOME #1'`],
    },
  ] satisfies { lines: string[]; name: string; signIn: SignIn }[])(
    "should write only the variables of $name sign-in",
    ({ signIn, lines }) => {
      expect(
        build(signIn)
          .split("\n")
          .filter((line) => /^(?:RESEND|EMAIL|AUTH)_/u.test(line)),
      ).toEqual(lines);
    },
  );
});
