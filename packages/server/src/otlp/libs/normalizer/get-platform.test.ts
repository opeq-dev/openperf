import { OPENPERF_ATTR } from "@openperf/shared/attributes";
import {
  ATTR_SERVICE_NAME,
  ATTR_TELEMETRY_SDK_LANGUAGE,
  TELEMETRY_SDK_LANGUAGE_VALUE_NODEJS,
  TELEMETRY_SDK_LANGUAGE_VALUE_WEBJS,
} from "@opentelemetry/semantic-conventions";
import { describe, expect, it } from "vite-plus/test";

import { getPlatform } from "./get-platform";

describe("getPlatform", () => {
  it("should use the declared openperf.source when it names a known platform", () => {
    expect(
      getPlatform({
        [OPENPERF_ATTR.source]: "mobile",
        [ATTR_TELEMETRY_SDK_LANGUAGE]: TELEMETRY_SDK_LANGUAGE_VALUE_WEBJS,
      }),
    ).toBe("mobile");
  });

  it("should detect the OpenTelemetry web SDK as a browser", () => {
    expect(getPlatform({ [ATTR_TELEMETRY_SDK_LANGUAGE]: TELEMETRY_SDK_LANGUAGE_VALUE_WEBJS })).toBe(
      "browser",
    );
  });

  it("should default to server for a plain server resource", () => {
    expect(
      getPlatform({
        [ATTR_SERVICE_NAME]: "checkout",
        [ATTR_TELEMETRY_SDK_LANGUAGE]: TELEMETRY_SDK_LANGUAGE_VALUE_NODEJS,
      }),
    ).toBe("server");
  });

  it("should ignore an openperf.source value that is not a platform", () => {
    expect(getPlatform({ [OPENPERF_ATTR.source]: "toaster" })).toBe("server");
  });
});
