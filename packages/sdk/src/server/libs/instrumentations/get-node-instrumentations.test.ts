import { afterEach, describe, expect, it } from "bun:test";

import { getNodeInstrumentations } from "./get-node-instrumentations";

const originalEnabled = Bun.env.OTEL_NODE_ENABLED_INSTRUMENTATIONS;

const getNames = () => {
  return getNodeInstrumentations({ captureLogs: true }).map(
    (instrumentation) => instrumentation.instrumentationName,
  );
};

describe("getNodeInstrumentations", () => {
  afterEach(() => {
    if (originalEnabled === undefined) {
      delete Bun.env.OTEL_NODE_ENABLED_INSTRUMENTATIONS;
    } else {
      Bun.env.OTEL_NODE_ENABLED_INSTRUMENTATIONS = originalEnabled;
    }
  });

  it("should leave out fs, dns, net, router and runtime-node and add fastify when env sets nothing", () => {
    const names = getNames();

    expect(names).toEqual(
      expect.arrayContaining([
        "@opentelemetry/instrumentation-express",
        "@opentelemetry/instrumentation-http",
        "@fastify/otel",
      ]),
    );
    expect(names).not.toEqual(
      expect.arrayContaining([
        expect.stringMatching(/instrumentation-(?:fs|dns|net|router|runtime-node)$/u),
      ]),
    );
  });

  it("should follow OTEL_NODE_ENABLED_INSTRUMENTATIONS when it is set", () => {
    Bun.env.OTEL_NODE_ENABLED_INSTRUMENTATIONS = "dns,http";

    expect(getNames()).toEqual([
      "@opentelemetry/instrumentation-dns",
      "@opentelemetry/instrumentation-http",
      "@fastify/otel",
    ]);
  });

  it("should keep leaving out dns when OTEL_NODE_ENABLED_INSTRUMENTATIONS is blank", () => {
    Bun.env.OTEL_NODE_ENABLED_INSTRUMENTATIONS = " ";

    expect(getNames()).not.toContain("@opentelemetry/instrumentation-dns");
  });
});
