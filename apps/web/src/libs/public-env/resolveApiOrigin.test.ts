import { afterEach, describe, expect, it } from "bun:test";

import { PUBLIC_ENV_GLOBAL } from "./constants";
import { resolveApiOrigin } from "./resolveApiOrigin";

afterEach(() => {
  Reflect.deleteProperty(globalThis, PUBLIC_ENV_GLOBAL);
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
});
