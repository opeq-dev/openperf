import { describe, expect, it, vi } from "bun:test";

import { getClient } from "../core";
import { initServer, type InitServerParams } from "./init-server";

describe("initServer when it stays off", () => {
  it.each([
    {
      when: "OTEL_SDK_DISABLED is set",
      env: { OTEL_SDK_DISABLED: " TRUE " },
      options: { dsn: "http://opf_test@127.0.0.1:9/ingest" },
    },
    { when: "no DSN is set", env: {}, options: {} },
  ])(
    "should stay off without creating instrumentations or adding process handlers when $when",
    ({ env, options }) => {
      const listeners = process.listenerCount("uncaughtException");
      const instrumentations = vi.fn<InitServerParams["instrumentations"]>(() => []);

      const created = initServer({ env, instrumentations, options });

      expect(created).toBeNull();
      expect(instrumentations).not.toHaveBeenCalled();
      expect(getClient()).toBeUndefined();
      expect(process.listenerCount("uncaughtException")).toBe(listeners);
    },
  );
});
