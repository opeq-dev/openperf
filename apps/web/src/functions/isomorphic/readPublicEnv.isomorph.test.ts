import { afterEach, describe, expect, it } from "bun:test";

import { PUBLIC_ENV_GLOBAL } from "@/libs/public-env";
import { runOnClient } from "@/testing";

import { readPublicEnv } from "./readPublicEnv.isomorph";

const keys = [
  "APP_DASHBOARD_ORIGIN",
  "API_ORIGIN",
  "API_INTERNAL_ORIGIN",
  "INGEST_ORIGIN",
  "MCP_ORIGIN",
] as const;

const originalEnv = keys.map((key) => [key, Bun.env[key]] as const);

const setEnv = (env: Partial<Record<(typeof keys)[number], string>>) => {
  keys.forEach((key) => {
    Bun.env[key] = env[key] ?? "";
  });
};

afterEach(() => {
  Reflect.deleteProperty(globalThis, PUBLIC_ENV_GLOBAL);
  originalEnv.forEach(([key, value]) => {
    if (value === undefined) {
      delete Bun.env[key];
    } else {
      Bun.env[key] = value;
    }
  });
});

describe("readPublicEnv", () => {
  it("should expose the public origins and hide the internal api origin", () => {
    setEnv({
      APP_DASHBOARD_ORIGIN: "https://app.openperf.dev",
      API_ORIGIN: "https://api.openperf.dev",
      API_INTERNAL_ORIGIN: "http://api:4000",
      INGEST_ORIGIN: "https://ingest.openperf.dev",
      MCP_ORIGIN: "https://mcp.openperf.dev",
    });
    expect(readPublicEnv()).toEqual({
      apiOrigin: "https://api.openperf.dev",
      appOrigin: "https://app.openperf.dev",
      ingestOrigin: "https://ingest.openperf.dev",
      mcpOrigin: "https://mcp.openperf.dev",
    });
  });

  it("should fall back to the default origins when they are not set", () => {
    setEnv({ APP_DASHBOARD_ORIGIN: "http://localhost:3000" });
    expect(readPublicEnv()).toEqual({
      apiOrigin: "http://localhost:4000",
      appOrigin: "http://localhost:3000",
      ingestOrigin: "http://localhost:4100",
      mcpOrigin: "http://localhost:4500",
    });
  });

  it("should read the env the server put on the page in the browser", () => {
    const env = {
      apiOrigin: "https://api.openperf.dev",
      appOrigin: "https://app.openperf.dev",
      ingestOrigin: "https://ingest.openperf.dev",
      mcpOrigin: "https://mcp.openperf.dev",
    };
    Reflect.set(globalThis, PUBLIC_ENV_GLOBAL, env);
    expect(runOnClient(() => readPublicEnv())).toEqual(env);
  });
});
