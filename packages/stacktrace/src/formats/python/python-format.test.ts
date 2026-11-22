import { describe, expect, it } from "vite-plus/test";

import { parseStackTrace } from "../../parse-stack-trace";
import { describeFrames, readFixture } from "../../testing";

describe("python stack traces", () => {
  it("should put the innermost frame first and mark installed packages as library code", async () => {
    const trace = parseStackTrace(await readFixture("python/simple"), "python");

    expect(trace.title).toBe("KeyError: 42");
    expect(describeFrames(trace.frames)).toEqual([
      "load_order /app/orders.py:6 app",
      "<lambda> /app/orders.py:9 app",
      "call /usr/local/lib/python3.9/site-packages/retrylib/__init__.py:2 library",
      "place /app/orders.py:9 app",
      "simple /app/orders.py:13 app",
    ]);
  });

  it("should treat the last traceback as the error and the one before it as its cause", async () => {
    const trace = parseStackTrace(await readFixture("python/chained"), "python");

    expect(trace.title).toBe("RuntimeError: checkout failed");
    expect(describeFrames(trace.frames)).toEqual(["chained /app/orders.py:22 app"]);
    expect(trace.causes.map((cause) => [cause.title, cause.frames[0]?.callee])).toEqual([
      ["KeyError: 42", "load_order"],
    ]);
  });

  it("should mark the standard library as library code", async () => {
    const trace = parseStackTrace(await readFixture("python/context"), "python");

    expect(describeFrames(trace.frames).slice(0, 2)).toEqual([
      "raw_decode /usr/local/lib/python3.9/json/decoder.py:353 library",
      "decode /usr/local/lib/python3.9/json/decoder.py:337 library",
    ]);
    expect(trace.causes.map((cause) => cause.title)).toEqual(["KeyError: 42"]);
  });

  it("should title an error by the first line of a message that spans several", () => {
    expect(
      parseStackTrace(
        [
          "Traceback (most recent call last):",
          '  File "/app/orders.py", line 6, in load_order',
          "ValueError: order is invalid",
          "total must be positive",
        ].join("\n"),
        "python",
      ).title,
    ).toBe("ValueError: order is invalid");
  });

  it("should mark a frozen module as library code", () => {
    expect(
      parseStackTrace('  File "<frozen importlib._bootstrap>", line 241, in _call', "python")
        .frames[0]?.inApp,
    ).toBe(false);
  });
});
