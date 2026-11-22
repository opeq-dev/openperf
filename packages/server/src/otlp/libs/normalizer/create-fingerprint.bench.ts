import { parseStackTrace } from "@openperf/stacktrace";
import { expect, test } from "vite-plus/test";

import { createFingerprint } from "./create-fingerprint";

const ERRORS = 500;
const STACK_LINES = 20;
const MESSAGE_LENGTH = 8192;
const FINGERPRINT_LENGTH = 64;

const parsed = Array.from({ length: ERRORS }, (_, error) => {
  const stack = [
    `TypeError: Cannot read properties of undefined (reading 'total') for order ${error}`,
    ...Array.from(
      { length: STACK_LINES },
      (__, frame) =>
        `    at handler${frame} (/app/src/orders/step-${(error + frame) % 60}.ts:${frame + 10}:15)`,
    ),
  ].join("\n");

  return { type: "TypeError", message: "", stack, frames: parseStackTrace(stack, "nodejs").frames };
});

const unparsed = Array.from({ length: ERRORS }, (_, error) => ({
  type: "System.InvalidOperationException",
  message: "",
  frames: [],
  stack: [
    `System.InvalidOperationException: order ${error} not found`,
    ...Array.from(
      { length: STACK_LINES },
      (__, frame) =>
        `   at Shop.Orders.Step${(error + frame) % 60}(Guid id, Int32 attempt 0x${(error * 4096 + frame).toString(16)}) in /src/Shop/Orders/Step${frame}.cs:line ${error + frame + 100}`,
    ),
  ].join("\n"),
}));

const messages = Array.from({ length: ERRORS }, (_, error) => ({
  type: "Error",
  stack: null,
  frames: [],
  message: Array.from(
    { length: 64 },
    (__, part) =>
      `request 0x${(error * 65_536 + part).toString(16).padStart(12, "0")} of user 9f1c2a3b-4d5e-6f70-8192-${part.toString(16).padStart(12, "0")} failed after ${1_790_000_000_000 + error * 1000 + part} ms in /assets/main.${(error + part).toString(16).padStart(8, "0")}.js:1:${23_456 + part}`,
  )
    .join("; ")
    .slice(0, MESSAGE_LENGTH),
}));

test("should fingerprint a batch of 500 errors", async ({ bench }) => {
  let length = 0;

  await bench.compare(
    bench("20 parsed frames", () => {
      length += parsed.map((error) => createFingerprint(error)).join("").length;
    }),
    bench("20 stack lines without frames", () => {
      length += unparsed.map((error) => createFingerprint(error)).join("").length;
    }),
    bench("message of 8,192 characters", () => {
      length += messages.map((error) => createFingerprint(error)).join("").length;
    }),
  );

  expect(length % (ERRORS * FINGERPRINT_LENGTH)).toBe(0);
  expect(length).toBeGreaterThan(0);
});
