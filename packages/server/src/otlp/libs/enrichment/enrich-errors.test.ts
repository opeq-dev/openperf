import {
  ATTR_CLIENT_ADDRESS,
  ATTR_DEVICE_MANUFACTURER,
  ATTR_DEVICE_MODEL_IDENTIFIER,
  ATTR_DEVICE_MODEL_NAME,
  ATTR_OS_NAME,
  ATTR_OS_VERSION,
  ATTR_USER_AGENT_ORIGINAL,
  OPENPERF_ATTR,
} from "@openperf/shared/attributes";
import { describe, expect, it } from "vite-plus/test";

import type { NormalizedError } from "../normalizer/extract-error";
import { enrichErrors } from "./enrich-errors";

const CHROME_ON_MAC =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.6613.84 Safari/537.36";
const CHROME_ON_PIXEL =
  "Mozilla/5.0 (Linux; Android 14; Pixel 8 Build/AP1A.240405.002) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.6367.54 Mobile Safari/537.36";
const errorWith = (attributes: Record<string, string>): NormalizedError => ({
  id: "01J0000000000000000000000",
  fingerprint: "f".repeat(64),
  timestamp: "2026-01-01T00:00:00.000000Z",
  environment: "production",
  serviceName: "shop-web",
  platform: "browser",
  level: "error",
  handled: false,
  type: "Error",
  message: "boom",
  culprit: null,
  stack: null,
  rawStack: null,
  transaction: null,
  traceId: null,
  spanId: null,
  userId: null,
  attributes,
  resourceAttributes: {},
  breadcrumbs: [],
});

const enrich = (attributes: Record<string, string>, userAgent: null | string) =>
  enrichErrors({
    errors: [errorWith(attributes)],
    context: { clientAddress: "203.0.113.7", userAgent },
  })[0]?.attributes;

describe("enrichErrors", () => {
  it("should add the caller address and derive browser and OS from a desktop user agent", () => {
    expect(enrich({}, CHROME_ON_MAC)).toMatchObject({
      [ATTR_CLIENT_ADDRESS]: "203.0.113.7",
      [ATTR_USER_AGENT_ORIGINAL]: CHROME_ON_MAC,
      [OPENPERF_ATTR.browserName]: "Chrome",
      [OPENPERF_ATTR.browserVersion]: "128.0.6613",
      [ATTR_OS_NAME]: "Mac OS",
      [ATTR_OS_VERSION]: "10.15.7",
      [ATTR_DEVICE_MANUFACTURER]: "Apple",
      [ATTR_DEVICE_MODEL_NAME]: "Macintosh",
    });
  });

  it("should name the vendor and model of an Android phone", () => {
    expect(enrich({}, CHROME_ON_PIXEL)).toMatchObject({
      [OPENPERF_ATTR.browserName]: "Chrome",
      [ATTR_OS_NAME]: "Android",
      [ATTR_DEVICE_MANUFACTURER]: "Google",
      [ATTR_DEVICE_MODEL_NAME]: "Pixel 8",
      [ATTR_DEVICE_MODEL_IDENTIFIER]: "Pixel 8",
    });
  });

  it("should keep attributes the producer already sent", () => {
    expect(
      enrich(
        { [ATTR_CLIENT_ADDRESS]: "10.0.0.1", [OPENPERF_ATTR.browserName]: "Custom" },
        CHROME_ON_MAC,
      ),
    ).toMatchObject({ [ATTR_CLIENT_ADDRESS]: "10.0.0.1", [OPENPERF_ATTR.browserName]: "Custom" });
  });

  it("should leave attributes untouched when the request tells nothing about the caller", () => {
    expect(
      enrichErrors({
        errors: [errorWith({ "app.feature": "cart" })],
        context: { clientAddress: null, userAgent: null },
      })[0]?.attributes,
    ).toEqual({ "app.feature": "cart" });
  });
});
