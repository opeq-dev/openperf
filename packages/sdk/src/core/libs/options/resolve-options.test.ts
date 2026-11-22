import { describe, expect, it } from "vite-plus/test";

import { resolveOptions } from "./resolve-options";

const dsn = "https://opf_01abc@ingest.example.com";

describe("resolveOptions", () => {
  it("should return null when no DSN is set", () => {
    expect(resolveOptions({ env: { OPENPERF_DSN: "" }, options: {} })).toBeNull();
  });

  it("should read the DSN, release and environment from env when options omit them", () => {
    expect(
      resolveOptions({
        env: { OPENPERF_DSN: dsn, OPENPERF_ENVIRONMENT: "staging", OPENPERF_RELEASE: "1.2.0" },
        options: {},
      }),
    ).toEqual({
      endpoint: "https://ingest.example.com",
      environment: "staging",
      release: "1.2.0",
      serviceName: undefined,
      token: "opf_01abc",
      tracesSampleRate: 1,
    });
  });

  it("should prefer options over env when both are set", () => {
    expect(
      resolveOptions({
        env: { OPENPERF_DSN: "https://opf_other@other.example.com", OPENPERF_RELEASE: "1.0.0" },
        options: { dsn, release: "2.0.0" },
      }),
    ).toMatchObject({ endpoint: "https://ingest.example.com", release: "2.0.0" });
  });

  it.each([-0.1, 1.5, Number.NaN])("should throw when tracesSampleRate is %s", (rate) => {
    expect(() => resolveOptions({ env: {}, options: { dsn, tracesSampleRate: rate } })).toThrow(
      RangeError,
    );
  });
});
