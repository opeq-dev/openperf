import { afterAll, beforeAll, describe, expect, it, vi } from "vite-plus/test";

import { captureException, startSpan } from "../core";
import { initServer } from "./init-server";
import { type OtlpReceiver, startOtlpReceiver } from "./libs/testing";

let receiver: OtlpReceiver;

describe("initServer when OTLP variables configure another backend", () => {
  beforeAll(async () => {
    vi.stubEnv("OTEL_EXPORTER_OTLP_HEADERS", "x-honeycomb-team=other-vendor-key");
    vi.stubEnv("OTEL_EXPORTER_OTLP_TIMEOUT", "1");
    receiver = await startOtlpReceiver();

    initServer({ env: {}, instrumentations: () => [], options: { dsn: receiver.dsn } });
  });

  afterAll(() => {
    vi.unstubAllEnvs();
    receiver.close();
  });

  it("should send only its own headers and settings to OpenPerf", async () => {
    startSpan({ name: "charge" }, () => captureException(new Error("card declined")));

    const { headers, logErrors, spans } = await receiver.readExport();

    expect(spans.map((span) => span.name)).toEqual(["charge"]);
    expect(logErrors.map((error) => error.message)).toEqual(["card declined"]);
    expect(headers.some((requestHeaders) => "x-honeycomb-team" in requestHeaders)).toBe(false);
  });
});
