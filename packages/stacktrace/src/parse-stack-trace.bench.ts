import { expect, test } from "vite-plus/test";

import { parseStackTrace } from "./parse-stack-trace";

const FRAMES = 50;

const v8 = [
  "TypeError: Cannot read properties of undefined (reading 'total')",
  ...Array.from(
    { length: FRAMES },
    (_, frame) => `    at handler${frame} (/app/src/orders/step-${frame}.ts:${frame + 10}:15)`,
  ),
].join("\n");

const browser = Array.from(
  { length: FRAMES },
  (_, frame) => `handler${frame}@https://app.test/assets/app-4f2a.js:1:${frame * 120 + 7}`,
).join("\n");

const stacks = {
  java: [
    "java.lang.IllegalStateException: order 42 not found",
    ...Array.from({ length: FRAMES }, (_, frame) =>
      frame % 5 === 2
        ? "\tat java.base/java.lang.Iterable.forEach(Iterable.java:75)"
        : `\tat com.acme.shop.Orders.lambda$step${frame}$0(Orders.java:${frame + 4})`,
    ),
  ].join("\n"),
  php: [
    "RuntimeException: order 42 not found",
    ...Array.from({ length: FRAMES }, (_, frame) =>
      frame % 5 === 2
        ? "\tat Illuminate.Support.Collection.each(Collection.php:3)"
        : `\tat App.Shop.OrderService.step${frame}(OrderService.php:${frame + 4})`,
    ),
  ].join("\n"),
  go: [
    "goroutine 1 [running]:",
    "go.opentelemetry.io/otel/sdk/trace.recordStackTrace(...)",
    "\t/go/pkg/mod/go.opentelemetry.io/otel/sdk@v1.47.0/trace/span.go:527",
    "go.opentelemetry.io/otel/sdk/trace.(*recordingSpan).RecordError(0x6c6e248b9a40, {0x262c40, 0x6c6e248d0400}, {0x6c6e248d0410, 0x1, 0x1})",
    "\t/go/pkg/mod/go.opentelemetry.io/otel/sdk@v1.47.0/trace/span.go:509 +0x388",
    ...Array.from({ length: FRAMES }, (_, frame) => [
      `github.com/acme/shop/orders.(*Service).Step${frame}(0x6c6e24924460?, {0x2646d0?, 0x47e100?}, 0x0?)`,
      `\t/src/orders/orders.go:${frame + 17} +0x174`,
    ]).flat(),
  ].join("\n"),
  python: [
    "Traceback (most recent call last):",
    ...Array.from({ length: FRAMES }, (_, frame) => [
      `  File "/app/orders.py", line ${frame + 9}, in step_${frame}`,
      `    return step_${frame + 1}(order_id)`,
    ]).flat(),
    "KeyError: 42",
  ].join("\n"),
  ruby: [
    "/app/orders.rb:3:in 'Object#load_order': order 1 not found (KeyError)",
    ...Array.from(
      { length: FRAMES - 1 },
      (_, frame) => `\tfrom /app/orders.rb:${frame + 6}:in 'Object#step_${frame}'`,
    ),
  ].join("\n"),
};

test("should parse a stack of 50 frames", async ({ bench }) => {
  let frames = 0;

  await bench.compare(
    bench("v8", () => {
      frames += parseStackTrace(v8).frames.length;
    }),
    bench("v8 with its language given", () => {
      frames += parseStackTrace(v8, "nodejs").frames.length;
    }),
    bench("browser", () => {
      frames += parseStackTrace(browser).frames.length;
    }),
  );

  expect(frames % FRAMES).toBe(0);
  expect(frames).toBeGreaterThan(0);
});

test.for(Object.entries(stacks))(
  "should parse a %s stack of 50 frames",
  async ([language, stack], { bench }) => {
    const frames = { detected: 0, given: 0 };

    await bench.compare(
      bench(language, () => {
        frames.detected += parseStackTrace(stack).frames.length;
      }),
      bench(`${language} with its language given`, () => {
        frames.given += parseStackTrace(stack, language).frames.length;
      }),
    );

    expect(frames.detected % FRAMES).toBe(0);
    expect(frames.given % FRAMES).toBe(0);
    expect(Math.min(frames.detected, frames.given)).toBeGreaterThan(0);
  },
);
