import { describe, expect, it, vi } from "bun:test";

import { trace } from "@opentelemetry/api";

import { ScopeStore } from "../scope";
import { ServerClient } from "./server-client";

describe("ServerClient", () => {
  it("should count captured exceptions", () => {
    const emit = vi.fn();
    const client = new ServerClient({
      logger: { emit, enabled: () => true },
      processors: [],
      scopes: new ScopeStore(),
      tracer: trace.getTracer("test"),
    });

    expect(client.getCapturedCount()).toBe(0);
    client.captureException(new Error("boom"), {});
    expect(client.getCapturedCount()).toBe(1);
    expect(emit).toHaveBeenCalledOnce();
  });
});
