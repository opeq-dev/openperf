import { afterEach, describe, expect, it } from "bun:test";

import { PUBLIC_ENV_GLOBAL } from "./constants";
import { readGlobalPublicEnv } from "./readGlobalPublicEnv";

const env = {
  apiOrigin: "https://api.openperf.dev",
  appOrigin: "https://app.openperf.dev",
  ingestOrigin: "https://ingest.openperf.dev",
  mcpOrigin: "https://mcp.openperf.dev",
};

afterEach(() => {
  Reflect.deleteProperty(globalThis, PUBLIC_ENV_GLOBAL);
});

describe("readGlobalPublicEnv", () => {
  it("should read the env the server put on the page", () => {
    Reflect.set(globalThis, PUBLIC_ENV_GLOBAL, env);
    expect(readGlobalPublicEnv()).toEqual(env);
  });

  it.each([
    { name: "nothing is on the page", value: undefined },
    { name: "the value is not an object", value: "https://api.openperf.dev" },
    { name: "an origin is missing", value: { ...env, mcpOrigin: undefined } },
    { name: "an origin is not a string", value: { ...env, apiOrigin: 4000 } },
  ])("should ignore the env when $name", ({ value }) => {
    Reflect.set(globalThis, PUBLIC_ENV_GLOBAL, value);
    expect(readGlobalPublicEnv()).toBeUndefined();
  });
});
