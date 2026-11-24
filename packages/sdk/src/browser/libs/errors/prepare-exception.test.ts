import { describe, expect, it } from "bun:test";

import {
  ATTR_EXCEPTION_MESSAGE,
  ATTR_EXCEPTION_STACKTRACE,
  ATTR_EXCEPTION_TYPE,
  OPENPERF_ATTR,
} from "@openperf/shared/attributes";

import type { ErrorCaptureOptions } from "../../types";
import { prepareException } from "./prepare-exception";

const error = new TypeError("order 42 failed");

const exception = {
  [ATTR_EXCEPTION_TYPE]: "TypeError",
  [ATTR_EXCEPTION_MESSAGE]: "order 42 failed",
  [ATTR_EXCEPTION_STACKTRACE]:
    "TypeError: order 42 failed\n    at track (https://cdn.vendor.test/tag.js:1:1)\n    at run (https://app.test/assets/app.js:2:1)",
  [OPENPERF_ATTR.errorHandled]: false,
};

const prepare = (errorCapture: ErrorCaptureOptions) =>
  prepareException({ error, exception, errorCapture });

const droppedCases: { errorCapture: ErrorCaptureOptions; name: string }[] = [
  { name: "a message substring", errorCapture: { ignoreErrors: ["order 42"] } },
  { name: "a message pattern", errorCapture: { ignoreErrors: [/^order \d+ failed$/u] } },
  { name: "the type in front of the message", errorCapture: { ignoreErrors: [/^TypeError: /u] } },
  { name: "a global pattern used twice", errorCapture: { ignoreErrors: [/order/gu, /order/gu] } },
  { name: "the file of the top frame", errorCapture: { denyUrls: ["cdn.vendor.test"] } },
  { name: "a file pattern", errorCapture: { denyUrls: [/\/tag\.js$/u] } },
  { name: "beforeSend returning null", errorCapture: { beforeSend: () => null } },
];

const keptCases: { errorCapture: ErrorCaptureOptions; name: string }[] = [
  { name: "no options", errorCapture: {} },
  { name: "another message", errorCapture: { ignoreErrors: ["cart is empty"] } },
  { name: "a file deeper in the stack", errorCapture: { denyUrls: ["app.test"] } },
  {
    name: "a throwing beforeSend",
    errorCapture: {
      beforeSend: () => {
        throw new Error("broken callback");
      },
    },
  },
];

describe("prepareException", () => {
  it.each(droppedCases)("should drop an error matching $name", ({ errorCapture }) => {
    expect(prepare(errorCapture)).toBeNull();
  });

  it.each(keptCases)("should keep an error as it is with $name", ({ errorCapture }) => {
    expect(prepare(errorCapture)).toEqual(exception);
  });

  it("should send what beforeSend returns and hand it the thrown value", () => {
    const prepared = prepare({
      beforeSend: (captured) => {
        return captured.error === error ? { ...captured, message: "order failed" } : null;
      },
    });

    expect(prepared).toEqual({ ...exception, [ATTR_EXCEPTION_MESSAGE]: "order failed" });
  });
});
