import { describe, expect, it } from "vite-plus/test";

import { parseStackTrace } from "../../parse-stack-trace";
import { describeFrames, readFixture } from "../../testing";

const readFrame = (line: string) => parseStackTrace(line, "java").frames[0];

describe("java stack traces", () => {
  it("should read frames with a path built from the package", async () => {
    const trace = parseStackTrace(await readFixture("java/simple"), "java");

    expect(trace.title).toBe("java.lang.IllegalStateException: order 42 not found");
    expect(describeFrames(trace.frames).slice(0, 4)).toEqual([
      "com.acme.shop.Orders.load com/acme/shop/Orders.java:4 app",
      "com.acme.shop.Orders.lambda$place$0 com/acme/shop/Orders.java:5 app",
      "java.lang.Iterable.forEach java/lang/Iterable.java:75 library",
      "com.acme.shop.Orders.place com/acme/shop/Orders.java:5 app",
    ]);
  });

  it("should complete each cause with the frames it shares with the error above it", async () => {
    const trace = parseStackTrace(await readFixture("java/chained"), "java");
    const methodsOf = (frames: typeof trace.frames) => {
      return frames.map((frame) => frame.callee?.split(".").at(-1));
    };

    expect(methodsOf(trace.frames)).toEqual(["checkout", "write", "main"]);
    expect(trace.causes.map((cause) => [cause.title, methodsOf(cause.frames)])).toEqual([
      ["java.io.IOException: db down", ["checkout", "write", "main"]],
      [
        "java.lang.IllegalStateException: order 42 not found",
        ["load", "lambda$place$0", "forEach", "place", "checkout", "write", "main"],
      ],
    ]);
  });

  it("should leave a suppressed exception out of the frames", async () => {
    const trace = parseStackTrace(await readFixture("java/suppressed"), "java");

    expect(trace.frames.map((frame) => frame.line)).toEqual([4, 7, 11, 13]);
    expect(trace.causes).toEqual([]);
  });

  it.each(["java/pool", "java/native"])(
    "should mark the jdk frames of %s as library code",
    async (fixture) => {
      const trace = parseStackTrace(await readFixture(fixture), "java");

      expect(
        [...trace.frames, ...trace.causes.flatMap((cause) => cause.frames)].every((frame) => {
          return frame.inApp === frame.file.startsWith("com/acme/shop/");
        }),
      ).toBe(true);
    },
  );

  it.each([
    "\tat com.acme.Orders.<init>(Native Method)",
    "\tat com.acme.Orders$$Lambda/0x0000000800c03000.run(Unknown Source)",
    "\tat com.acme.Orders$$SpringCGLIB$$0.place(<generated>)",
  ])("should mark %s as library code without a file", (line) => {
    expect(readFrame(line)).toMatchObject({ file: "", line: null, inApp: false });
  });

  it.each([
    ["\tat com.acme.Orders.lambda$place$0(Orders.java:5)", "com.acme.Orders.lambda$place"],
    ["\tat com.acme.Orders.lambda$place$12(Orders.java:9)", "com.acme.Orders.lambda$place"],
    [
      "\tat com.acme.Orders$$Lambda$14/0x0000000800c03000.run(Unknown Source)",
      "com.acme.Orders$$Lambda.run",
    ],
    [
      "\tat com.acme.Orders$$Lambda/0x0000000800c04000.run(Unknown Source)",
      "com.acme.Orders$$Lambda.run",
    ],
    [
      "\tat com.acme.Orders$$EnhancerBySpringCGLIB$$1a2b3c4d.place(<generated>)",
      "com.acme.Orders$$EnhancerBySpringCGLIB$$.place",
    ],
    ["\tat com.sun.proxy.$Proxy123.place(Unknown Source)", "com.sun.proxy.$Proxy.place"],
    [
      "\tat jdk.internal.reflect.GeneratedMethodAccessor42.invoke(Unknown Source)",
      "jdk.internal.reflect.GeneratedMethodAccessor.invoke",
    ],
  ])("should sign %s as %s", (line, signature) => {
    expect(readFrame(line)?.signature).toBe(signature);
  });

  it("should read a frame without the class loader and the module before its class", () => {
    expect(readFrame("\tat app//com.acme.Orders.place(Orders.java:5)")).toMatchObject({
      callee: "com.acme.Orders.place",
      file: "com/acme/Orders.java",
    });
  });

  it("should not read a v8 frame, which has the same shape", () => {
    expect(parseStackTrace("Error: x\n    at run (/app/src/main.ts:3:1)", "java").frames).toEqual(
      [],
    );
  });
});
