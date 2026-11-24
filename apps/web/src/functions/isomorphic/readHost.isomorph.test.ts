import { afterEach, describe, expect, it } from "bun:test";

import { PUBLIC_ENV_GLOBAL } from "@/libs/public-env";
import { runOnClient } from "@/testing";

import { readHost } from "./readHost.isomorph";

afterEach(() => {
  Reflect.deleteProperty(globalThis, PUBLIC_ENV_GLOBAL);
});

describe("readHost", () => {
  it("should keep the port of the dashboard origin", () => {
    Reflect.set(globalThis, PUBLIC_ENV_GLOBAL, {
      apiOrigin: "http://localhost:4000",
      appOrigin: "http://localhost:3000",
      ingestOrigin: "http://localhost:4100",
      mcpOrigin: "http://localhost:4500",
    });
    expect(runOnClient(() => readHost())).toBe("localhost:3000");
  });
});
