import { describe, expect, it, vi } from "vite-plus/test";

import { getClient } from "../core";
import { initServer, type InitServerParams } from "./init-server";

describe("initServer when OTEL_SDK_DISABLED is set", () => {
  it("should stay off without creating instrumentations or adding process handlers", () => {
    const listeners = process.listenerCount("uncaughtException");
    const instrumentations = vi.fn<InitServerParams["instrumentations"]>(() => []);

    const created = initServer({
      env: { OTEL_SDK_DISABLED: " TRUE " },
      instrumentations,
      options: { dsn: "http://opf_test@127.0.0.1:9/ingest" },
    });

    expect(created).toBeNull();
    expect(instrumentations).not.toHaveBeenCalled();
    expect(getClient()).toBeUndefined();
    expect(process.listenerCount("uncaughtException")).toBe(listeners);
  });
});
