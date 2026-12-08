import { afterEach, describe, expect, it } from "bun:test";

import { hideWindow } from "@/testing";

import { PUBLIC_ENV_GLOBAL } from "./constants";
import { resolveApiOrigin } from "./resolveApiOrigin";

const keys = ["API_ORIGIN", "API_INTERNAL_ORIGIN"] as const;

const originalEnv = keys.map((key) => [key, Bun.env[key]] as const);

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

describe("resolveApiOrigin", () => {
  it("should use the api origin the server put on the page", () => {
    Reflect.set(globalThis, PUBLIC_ENV_GLOBAL, {
      apiOrigin: "https://api.openperf.dev",
      appOrigin: "https://app.openperf.dev",
      ingestOrigin: "https://ingest.openperf.dev",
      mcpOrigin: "https://mcp.openperf.dev",
    });
    expect(resolveApiOrigin()).toBe("https://api.openperf.dev");
  });

  it("should fall back to the local api without a page env", () => {
    expect(resolveApiOrigin()).toBe("http://localhost:4000");
  });

  it("should use the internal api origin outside the browser when it is set", () => {
    hideWindow();
    Bun.env.API_ORIGIN = "https://api.openperf.dev";
    Bun.env.API_INTERNAL_ORIGIN = "http://api:4000";
    expect(resolveApiOrigin()).toBe("http://api:4000");
  });

  it("should use the public api origin outside the browser without an internal one", () => {
    hideWindow();
    Bun.env.API_ORIGIN = "https://api.openperf.dev";
    delete Bun.env.API_INTERNAL_ORIGIN;
    expect(resolveApiOrigin()).toBe("https://api.openperf.dev");
  });
});
