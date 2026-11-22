import {
  ATTR_DEVICE_MANUFACTURER,
  ATTR_DEVICE_MODEL_NAME,
  ATTR_OS_NAME,
  ATTR_SERVICE_VERSION,
  ATTR_USER_EMAIL,
  OPENPERF_ATTR,
} from "@openperf/shared/attributes";
import { describe, expect, it } from "vite-plus/test";

import type { ErrorOccurrence } from "@/libs/api";

import { getOccurrenceTags } from "./getOccurrenceTags";

const occurrence: Parameters<typeof getOccurrenceTags>[0] = {
  attributes: {
    [ATTR_USER_EMAIL]: "ann@acme.dev",
    [OPENPERF_ATTR.browserName]: "Chrome",
    [ATTR_OS_NAME]: "macOS",
    [ATTR_DEVICE_MANUFACTURER]: "Apple",
    [ATTR_DEVICE_MODEL_NAME]: "iPhone 15",
    [OPENPERF_ATTR.runtimeName]: "node",
  },
  environment: "production",
  handled: true,
  level: "error",
  platform: "server",
  resourceAttributes: { [ATTR_SERVICE_VERSION]: "web@2.14.0" },
  transaction: "POST /checkout",
  userId: null,
};

const getTagIds = (overrides: Partial<ErrorOccurrence>) =>
  getOccurrenceTags({ ...occurrence, ...overrides }).map((tag) => tag.id);

describe("getOccurrenceTags", () => {
  it("should show only the tags of the event platform", () => {
    expect(getTagIds({ platform: "mobile" })).toEqual([
      "environment",
      "release",
      "os",
      "device",
      "user",
    ]);
  });

  it("should flag only fatal and warning levels", () => {
    expect(getTagIds({ level: "error" })).not.toContain("level");
    expect(getOccurrenceTags({ ...occurrence, level: "fatal" })).toContainEqual(
      expect.objectContaining({ id: "level", tone: "danger" }),
    );
    expect(getOccurrenceTags({ ...occurrence, level: "warn" })).toContainEqual(
      expect.objectContaining({ id: "level", tone: "warning" }),
    );
  });

  it("should flag only unhandled events", () => {
    expect(getTagIds({ handled: true })).not.toContain("handled");
    expect(getTagIds({ handled: null })).not.toContain("handled");
    expect(getOccurrenceTags({ ...occurrence, handled: false })).toContainEqual(
      expect.objectContaining({ id: "handled", tone: "warning" }),
    );
  });

  it("should take the release from the event when the resource has none", () => {
    expect(
      getOccurrenceTags({
        ...occurrence,
        attributes: { [ATTR_SERVICE_VERSION]: "web@2.13.0" },
        resourceAttributes: {},
      }).find((tag) => tag.id === "release")?.value,
    ).toBe("web@2.13.0");
  });

  it("should skip tags the event does not carry", () => {
    expect(
      getTagIds({ attributes: {}, environment: "", resourceAttributes: {}, transaction: null }),
    ).toEqual([]);
  });

  it("should show the user from the user id column", () => {
    expect(
      getOccurrenceTags({ ...occurrence, attributes: {}, userId: "u_1" }).find(
        (tag) => tag.id === "user",
      )?.value,
    ).toBe("u_1");
  });
});
