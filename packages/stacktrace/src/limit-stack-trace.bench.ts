import { expect, test } from "vite-plus/test";

import { limitStackTrace } from "./limit-stack-trace";

const HEAD_LINES = 50;
const TAIL_LINES = 200;
const MAX_CAUSES = 5;
const JVM_FRAMES = 5000;

const v8 = [
  "RangeError: Maximum call stack size exceeded",
  ...Array.from(
    { length: 10_000 },
    (_, frame) => `    at visit${frame % 7} (/app/src/tree/visit-${frame % 7}.ts:${frame + 10}:15)`,
  ),
].join("\n");

const jvm = [
  "java.lang.RuntimeException: checkout failed",
  ...Array.from(
    { length: JVM_FRAMES },
    (_, frame) => `\tat com.acme.shop.Orders.step${frame % 40}(Orders.java:${frame + 10})`,
  ),
  ...Array.from({ length: 2000 }, (_, cause) => [
    `Caused by: java.lang.IllegalStateException: c${cause}`,
    `\t... ${JVM_FRAMES - 1} more`,
  ]).flat(),
].join("\n");

const countLimitedLines = (stack: string, language?: string) =>
  limitStackTrace({
    stack,
    language,
    maxCauses: MAX_CAUSES,
    maxLines: 40_000,
    headLines: HEAD_LINES,
    tailLines: TAIL_LINES,
  }).stack.split("\n").length;

test("should limit an unbounded stack of 10,000 frames", async ({ bench }) => {
  let lines = 0;

  await bench.compare(
    bench("v8", () => {
      lines += countLimitedLines(v8);
    }),
    bench("v8 with its language given", () => {
      lines += countLimitedLines(v8, "nodejs");
    }),
  );

  expect(lines % (HEAD_LINES + TAIL_LINES)).toBe(0);
  expect(lines).toBeGreaterThan(0);
});

test("should limit a jvm stack of 5,000 frames and 2,000 causes", async ({ bench }) => {
  let lines = 0;

  await bench("jvm with its language given", () => {
    lines += countLimitedLines(jvm, "java");
  }).run();

  expect(lines % (HEAD_LINES + TAIL_LINES + MAX_CAUSES * 2)).toBe(0);
  expect(lines).toBeGreaterThan(0);
});

test("should limit a stack of 1,000,000 empty lines", async ({ bench }) => {
  const stack = "\n".repeat(1_000_000);
  let lines = 0;

  await bench("empty lines", () => {
    lines += countLimitedLines(stack);
  }).run();

  expect(lines % (HEAD_LINES + TAIL_LINES)).toBe(0);
  expect(lines).toBeGreaterThan(0);
});
