import {
  ATTR_BROWSER_LANGUAGE,
  ATTR_CLIENT_ADDRESS,
  ATTR_DEVICE_MANUFACTURER,
  ATTR_DEVICE_MODEL_IDENTIFIER,
  ATTR_DEVICE_MODEL_NAME,
  ATTR_OS_NAME,
  ATTR_OS_VERSION,
  ATTR_USER_EMAIL,
  ATTR_USER_ID,
  ATTR_USER_NAME,
  OPENPERF_ATTR,
} from "@openperf/shared/attributes";
import { describe, expect, it } from "vite-plus/test";

import { getContexts } from "./getContexts";

const previewOf = (attributes: Record<string, string>) => getContexts({ attributes })[0]?.preview;

describe("getContexts", () => {
  it("should drop a group whose attributes are all missing", () => {
    const contexts = getContexts({ attributes: { [ATTR_OS_NAME]: "macOS" } });
    expect(contexts.map((context) => context.id)).toEqual(["operating system"]);
    expect(contexts[0]?.title).toEqual("operating system");
  });

  it("should keep the group ids that persisted open states were saved under", () => {
    expect(
      getContexts({
        attributes: {
          [ATTR_USER_ID]: "u-1",
          [ATTR_BROWSER_LANGUAGE]: "en",
          [ATTR_OS_NAME]: "macOS",
          [ATTR_DEVICE_MANUFACTURER]: "Apple",
          [OPENPERF_ATTR.cultureLocale]: "en-US",
          [OPENPERF_ATTR.runtimeName]: "Node",
          [OPENPERF_ATTR.transaction]: "GET /",
        },
        traceId: "t-1",
      }).map((context) => context.id),
    ).toEqual([
      "user",
      "browser",
      "operating system",
      "device",
      "culture",
      "runtime",
      "page",
      "trace",
    ]);
  });

  it("should keep the item ids stable and separate from the displayed labels", () => {
    const contexts = getContexts({
      attributes: { [ATTR_CLIENT_ADDRESS]: "10.0.0.1" },
      traceId: "t-1",
      spanId: "s-1",
    });
    expect(contexts.flatMap((context) => context.items.map((item) => item.id))).toEqual([
      "ip-address",
      "trace-id",
      "span-id",
    ]);
    expect(contexts[0]?.items[0]?.label).toEqual("ip address");
    expect(contexts[1]?.items[0]?.label).toEqual("trace id");
  });

  it("should keep only the items that carry a value", () => {
    expect(
      getContexts({
        attributes: { [ATTR_USER_ID]: "u-1", [ATTR_USER_EMAIL]: "a@b.c" },
      })[0]?.items,
    ).toEqual([
      { id: "id", label: "id", value: "u-1" },
      { id: "email", label: "email", value: "a@b.c" },
    ]);
  });

  it("should fall back to the model identifier for the device family", () => {
    expect(
      getContexts({
        attributes: {
          [ATTR_DEVICE_MANUFACTURER]: "Apple",
          [ATTR_DEVICE_MODEL_IDENTIFIER]: "iPhone15,2",
        },
      })[0]?.items,
    ).toEqual([
      { id: "brand", label: "brand", value: "Apple" },
      { id: "family", label: "family", value: "iPhone15,2" },
    ]);
  });

  it("should show the model beside the family when they differ", () => {
    expect(
      getContexts({
        attributes: {
          [ATTR_DEVICE_MODEL_NAME]: "iPhone 14 Pro",
          [ATTR_DEVICE_MODEL_IDENTIFIER]: "iPhone15,2",
        },
      })[0]?.items,
    ).toEqual([
      { id: "family", label: "family", value: "iPhone 14 Pro" },
      { id: "model", label: "model", value: "iPhone15,2" },
    ]);
  });

  it("should read the trace ids off the source and mark them copyable", () => {
    expect(
      getContexts({
        attributes: { [OPENPERF_ATTR.traceStatus]: "ERROR" },
        traceId: "t-1",
        spanId: "s-1",
      }),
    ).toEqual([
      {
        id: "trace",
        title: "trace",
        items: [
          { id: "trace-id", label: "trace id", value: "t-1", copy: true, traceLink: true },
          { id: "span-id", label: "span id", value: "s-1", copy: true },
          { id: "status", label: "status", value: "ERROR" },
        ],
        preview: { text: "t-1 · ERROR" },
      },
    ]);
  });

  it("should preview the user by username, then email, then id", () => {
    expect(
      previewOf({ [ATTR_USER_ID]: "u-1", [ATTR_USER_EMAIL]: "a@b.c", [ATTR_USER_NAME]: "ann" }),
    ).toEqual({ text: "ann", kind: "user", email: "a@b.c" });
    expect(previewOf({ [ATTR_USER_ID]: "u-1", [ATTR_USER_EMAIL]: "a@b.c" })).toEqual({
      text: "a@b.c",
      kind: "user",
      email: "a@b.c",
    });
    expect(previewOf({ [ATTR_USER_ID]: "u-1" })?.text).toBe("u-1");
  });

  it("should show the email in lowercase", () => {
    expect(getContexts({ attributes: { [ATTR_USER_EMAIL]: "Ann@Acme.DEV" } })[0]).toEqual({
      id: "user",
      title: "user",
      items: [{ id: "email", label: "email", value: "ann@acme.dev" }],
      preview: { text: "ann@acme.dev", kind: "user", email: "ann@acme.dev" },
    });
  });

  it("should preview a name together with its version", () => {
    const [browser, os, runtime] = getContexts({
      attributes: {
        [OPENPERF_ATTR.browserName]: "Chrome",
        [OPENPERF_ATTR.browserVersion]: "128.0.0",
        [ATTR_OS_NAME]: "Ubuntu",
        [ATTR_OS_VERSION]: "22.04",
        [OPENPERF_ATTR.runtimeName]: "CPython",
        [OPENPERF_ATTR.runtimeVersion]: "3.12",
      },
    });
    expect(browser?.preview).toEqual({ text: "Chrome 128.0.0", kind: "browser", brand: "Chrome" });
    expect(os?.preview).toEqual({ text: "Ubuntu 22.04", kind: "os", brand: "Ubuntu" });
    expect(runtime?.preview).toEqual({ text: "CPython 3.12", kind: "runtime", brand: "CPython" });
  });

  it("should not repeat the manufacturer in the device preview", () => {
    expect(
      previewOf({ [ATTR_DEVICE_MANUFACTURER]: "Apple", [ATTR_DEVICE_MODEL_NAME]: "iPhone 14 Pro" }),
    ).toEqual({
      text: "Apple iPhone 14 Pro",
      kind: "device",
      brand: "Apple",
      family: "iPhone 14 Pro",
    });
    expect(
      previewOf({
        [ATTR_DEVICE_MANUFACTURER]: "Google",
        [ATTR_DEVICE_MODEL_NAME]: "Google Pixel 8",
      })?.text,
    ).toBe("Google Pixel 8");
  });

  it("should join the values when a group has no dedicated preview", () => {
    expect(
      getContexts({
        attributes: { [OPENPERF_ATTR.cultureCalendar]: "gregory" },
      })[0]?.preview,
    ).toEqual({ text: "gregory" });
  });
});
