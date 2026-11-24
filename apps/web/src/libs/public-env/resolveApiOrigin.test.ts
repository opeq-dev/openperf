import { afterEach, describe, expect, it } from "bun:test";

import { hideWindow } from "@/testing";

import { PUBLIC_ENV_GLOBAL } from "./constants";
import { resolveApiOrigin } from "./resolveApiOrigin";

const originalApiOrigin = Bun.env.API_ORIGIN;

afterEach(() => {
  Reflect.deleteProperty(globalThis, PUBLIC_ENV_GLOBAL);

  if (originalApiOrigin === undefined) {
    delete Bun.env.API_ORIGIN;
  } else {
    Bun.env.API_ORIGIN = originalApiOrigin;
  }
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

  it("should use the internal api origin outside the browser", () => {
    hideWindow();
    Bun.env.API_ORIGIN = "http://api:4000";
    expect(resolveApiOrigin()).toBe("http://api:4000");
  });
});
