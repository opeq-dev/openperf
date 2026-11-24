import { afterAll, beforeAll, describe, expect, it } from "bun:test";

import { captureException, startSpan } from "../core";
import { initServer } from "./init-server";
import { type OtlpReceiver, startOtlpReceiver } from "./libs/testing";

let receiver: OtlpReceiver;
const originalHeaders = Bun.env.OTEL_EXPORTER_OTLP_HEADERS;
const originalTimeout = Bun.env.OTEL_EXPORTER_OTLP_TIMEOUT;

describe("initServer when OTLP variables configure another backend", () => {
  beforeAll(async () => {
    Bun.env.OTEL_EXPORTER_OTLP_HEADERS = "x-honeycomb-team=other-vendor-key";
    Bun.env.OTEL_EXPORTER_OTLP_TIMEOUT = "1";
    receiver = await startOtlpReceiver();

    initServer({ env: {}, instrumentations: () => [], options: { dsn: receiver.dsn } });
  });

  afterAll(() => {
    if (originalHeaders === undefined) {
      delete Bun.env.OTEL_EXPORTER_OTLP_HEADERS;
    } else {
      Bun.env.OTEL_EXPORTER_OTLP_HEADERS = originalHeaders;
    }
    if (originalTimeout === undefined) {
      delete Bun.env.OTEL_EXPORTER_OTLP_TIMEOUT;
    } else {
      Bun.env.OTEL_EXPORTER_OTLP_TIMEOUT = originalTimeout;
    }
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
