import { trace } from "@opentelemetry/api";
import { TracerProvider } from "@opentelemetry/sdk-trace";
import { afterAll, beforeAll, describe, expect, it, vi } from "vite-plus/test";

import { captureException, setUser, startSpan } from "../core";
import { initServer } from "./init-server";
import { type OtlpReceiver, startOtlpReceiver } from "./libs/testing";

let receiver: OtlpReceiver;

describe("initServer when another SDK already set up OpenTelemetry", () => {
  beforeAll(async () => {
    receiver = await startOtlpReceiver();
    trace.setGlobalTracerProvider(new TracerProvider({}));
  });

  afterAll(() => {
    receiver.close();
  });

  it("should warn and stay off instead of sending to the other SDK", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);

    const created = initServer({
      env: {},
      instrumentations: () => [],
      options: { dsn: receiver.dsn },
    });
    startSpan({ name: "charge" }, () => {
      setUser({ id: "user-1" });
    });
    captureException(new Error("card declined"));

    const { logErrors, spans } = await receiver.readExport();

    expect(created).toBeNull();
    expect(warn).toHaveBeenCalledOnce();
    expect([...spans, ...logErrors]).toEqual([]);
  });
});
