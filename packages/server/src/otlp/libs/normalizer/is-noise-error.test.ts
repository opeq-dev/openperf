import { type InboundFilter, inboundFilters } from "@openperf/shared";
import { parseStackTrace } from "@openperf/stacktrace";
import { describe, expect, it } from "vite-plus/test";

import { isNoiseError } from "./is-noise-error";

interface NoiseCase {
  filters?: readonly InboundFilter[];
  message: string;
  platform: "browser" | "server";
  stack: null | string;
}

const isNoise = ({ filters = inboundFilters, message, platform, stack }: NoiseCase) => {
  return isNoiseError({
    error: { message, platform },
    frames: parseStackTrace(stack ?? "").frames,
    inboundFilters: filters,
  });
};

const appStack = "TypeError: x\n    at render (https://app.test/assets/app.js:1:1)";

describe("isNoiseError", () => {
  it.each([
    "Script error.",
    "ResizeObserver loop limit exceeded",
    "ResizeObserver loop completed with undelivered notifications.",
    "Cannot redefine property: ethereum",
    "Can't find variable: gmo",
    "undefined is not an object (evaluating 'a.L')",
    "Java object is gone",
    "Object Not Found Matching Id:3, MethodName:simulateEvent, ParamCount:1",
    "Uncaught Error: Extension context invalidated.",
    "TypeError: can't access dead object",
    "null is not an object (evaluating 'window.__gCrWeb.edgeTranslate')",
  ])("should treat the browser message %s as noise", (message) => {
    expect(isNoise({ message, platform: "browser", stack: appStack })).toBe(true);
  });

  it.each([
    "chrome-extension://abcdef/content.js",
    "moz-extension://abcdef/content.js",
    "safari-web-extension://abcdef/content.js",
    "webkit-masked-url://hidden/",
  ])("should treat a browser error raised in %s as noise", (file) => {
    expect(
      isNoise({
        message: "x is undefined",
        platform: "browser",
        stack: `TypeError: x is undefined\n    at inject (${file}:1:1)\n    at run (https://app.test/assets/app.js:2:1)`,
      }),
    ).toBe(true);
  });

  it("should keep an application error that an extension frame only passes through", () => {
    expect(
      isNoise({
        message: "x is undefined",
        platform: "browser",
        stack:
          "TypeError: x is undefined\n    at render (https://app.test/assets/app.js:1:1)\n    at wrap (chrome-extension://abcdef/content.js:2:1)",
      }),
    ).toBe(false);
  });

  it.each([
    { message: "Cannot redefine property: total", platform: "browser", stack: appStack },
    { message: "cart is empty", platform: "browser", stack: null },
    { message: "Java object is gone", platform: "server", stack: null },
  ] as const)("should keep $platform error $message", (error) => {
    expect(isNoise(error)).toBe(false);
  });

  it.each([
    { filter: "known_noise", message: "Script error.", stack: appStack },
    {
      filter: "browser_extensions",
      message: "x is undefined",
      stack: "TypeError: x is undefined\n    at inject (chrome-extension://abcdef/content.js:1:1)",
    },
  ] as const)(
    "should keep what $filter drops when a project turns it off",
    ({ filter, message, stack }) => {
      const error = { message, platform: "browser", stack } as const;

      expect(isNoise({ ...error, filters: [filter] })).toBe(true);
      expect(isNoise({ ...error, filters: inboundFilters.filter((item) => item !== filter) })).toBe(
        false,
      );
    },
  );
});
