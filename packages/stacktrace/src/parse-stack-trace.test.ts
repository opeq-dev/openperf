import { describe, expect, it } from "vite-plus/test";

import { parseStackTrace } from "./parse-stack-trace";
import { readFixture } from "./testing";

describe("parseStackTrace", () => {
  it.each([
    ["go/place", "github.com/acme/shop/orders.(*Service).Place"],
    ["go/place-trimpath", "github.com/acme/shop/orders.(*Service).Place"],
    ["java/chained", "com.acme.shop.Orders.checkout"],
    ["php/simple-84", "App.Shop.OrderService.load"],
    ["python/chained", "chained"],
    ["ruby/chained-26", "rescue in chained"],
    ["ruby/chained-34", "Object#chained"],
  ])("should recognize %s when no language is given", async (fixture, callee) => {
    expect(parseStackTrace(await readFixture(fixture)).frames[0]?.callee).toBe(callee);
  });

  it("should recognize a javascript stack when no language is given", () => {
    expect(parseStackTrace("Error: x\n    at run (/app/src/main.ts:3:1)").frames).toMatchObject([
      { callee: "run", file: "/app/src/main.ts" },
    ]);
  });

  it("should recognize the format that reads the most frames", async () => {
    const stack = `${await readFixture("python/simple")}\nConnectionError: redis://cache@db:6379`;

    expect(parseStackTrace(stack).frames.map((frame) => frame.callee)).toEqual([
      "load_order",
      "<lambda>",
      "call",
      "place",
      "simple",
    ]);
  });

  it("should prefer the format of the frame over a message that looks like a browser frame", () => {
    expect(
      parseStackTrace(
        [
          "Traceback (most recent call last):",
          '  File "/app/orders.py", line 6, in load_order',
          "ConnectionError: redis://cache@db:6379",
        ].join("\n"),
      ).frames,
    ).toMatchObject([{ callee: "load_order", file: "/app/orders.py" }]);
  });

  it("should apply java library rules when a stack that php shares comes without a language", () => {
    expect(
      parseStackTrace("x\n\tat Illuminate.Support.Collection.each(Collection.php:3)").frames[0]
        ?.inApp,
    ).toBe(true);
  });

  it("should read nothing when the language has no format", () => {
    expect(
      parseStackTrace("   0: shop::place\n             at ./src/main.rs:5:13", "rust"),
    ).toEqual({
      title: "",
      frames: [],
      causes: [],
    });
  });

  it("should read nothing when the stack is not in the format of its language", async () => {
    expect(parseStackTrace(await readFixture("java/simple"), "python").frames).toEqual([]);
  });

  it.each([
    { name: "nested parentheses after at", line: `    at ${"a (".repeat(21_846)}` },
    { name: "positions that never end a frame", line: `    at ${":1:1 (".repeat(10_923)}x` },
    { name: "python file headers", line: `File "F${'", line 0, in '.repeat(4682)}\r"` },
    { name: "ruby headers without a closing quote", line: `n${":0:in 'n".repeat(8192)}x:` },
    { name: "line numbers without a file", line: `\t${":1 ".repeat(21_846)}x` },
    { name: "java frames that never close", line: `\tat ${"a(".repeat(32_768)}` },
  ])("should give up on a 65 536 character line of $name within 50 ms", ({ line }) => {
    const startedAt = performance.now();

    expect(parseStackTrace(`${line}\n${line}`).frames).toEqual([]);
    expect(performance.now() - startedAt).toBeLessThan(50);
  });
});
