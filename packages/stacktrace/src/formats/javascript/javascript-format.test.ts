import { describe, expect, it } from "vite-plus/test";

import { parseJavaScriptStackTrace } from "./parse-javascript-stack-trace";

const readFrames = (lines: string[]) => {
  return parseJavaScriptStackTrace(lines.join("\n")).frames.map(({ callee, file, line }) => ({
    callee,
    file,
    line,
  }));
};

const signatureOf = (line: string) => parseJavaScriptStackTrace(line).frames[0]?.signature;

describe("parseJavaScriptStackTrace", () => {
  it("should read every frame of a v8 stack with its position", () => {
    expect(
      parseJavaScriptStackTrace(
        [
          "TypeError: Cannot read properties of undefined",
          "    at calculateTotals (/app/src/orders/totals.ts:42:19)",
          "    at /app/src/main.ts:3:1",
        ].join("\n"),
      ),
    ).toEqual({
      title: "TypeError: Cannot read properties of undefined",
      causes: [],
      frames: [
        {
          raw: "    at calculateTotals (/app/src/orders/totals.ts:42:19)",
          callee: "calculateTotals",
          file: "/app/src/orders/totals.ts",
          line: 42,
          column: 19,
          inApp: true,
          signature: "calculateTotals@/app/src/orders/totals.ts",
        },
        {
          raw: "    at /app/src/main.ts:3:1",
          callee: null,
          file: "/app/src/main.ts",
          line: 3,
          column: 1,
          inApp: true,
          signature: "@/app/src/main.ts",
        },
      ],
    });
  });

  it("should read browser frames with and without a column", () => {
    expect(
      parseJavaScriptStackTrace(
        "loadOrder@https://app.test/assets/app.js:3:7\nhandler@https://app.test/assets/app.js:88",
      ),
    ).toMatchObject({
      title: "",
      frames: [
        { callee: "loadOrder", file: "https://app.test/assets/app.js", line: 3, column: 7 },
        { callee: "handler", file: "https://app.test/assets/app.js", line: 88, column: null },
      ],
    });
  });

  it("should read a browser frame without a function name", () => {
    expect(readFrames(["@https://app.test/assets/app.js:10:5"])).toEqual([
      { callee: null, file: "https://app.test/assets/app.js", line: 10 },
    ]);
  });

  it("should skip a line longer than 1024 characters", () => {
    expect(
      readFrames([
        `    at load (https://app.test/${"a".repeat(1024)}.js:1:1)`,
        "    at run (https://app.test/assets/app.js:2:1)",
      ]),
    ).toEqual([{ callee: "run", file: "https://app.test/assets/app.js", line: 2 }]);
  });

  it("should read a frame with windows line endings and keep its line as sent", () => {
    expect(parseJavaScriptStackTrace("    at run (/app/src/main.ts:3:1) \r").frames).toMatchObject([
      { raw: "    at run (/app/src/main.ts:3:1) \r", file: "/app/src/main.ts", line: 3 },
    ]);
  });

  it.each([
    "/app/node_modules/express/lib/router.js",
    "node:internal/process/task_queues",
    "internal/modules/cjs/loader.js",
    "chrome-extension://abcdef/content.js",
    "moz-extension://abcdef/content.js",
    "safari-web-extension://abcdef/content.js",
    "webkit-masked-url://hidden/",
  ])("should mark a frame in %s as library code", (file) => {
    expect(parseJavaScriptStackTrace(`    at run (${file}:1:1)`).frames[0]?.inApp).toBe(false);
  });

  it("should keep application paths that merely contain an internal folder in app", () => {
    expect(
      parseJavaScriptStackTrace("    at load (/app/src/internal/config.ts:3:1)").frames[0]?.inApp,
    ).toBe(true);
  });

  it("should sign a frame alike when the origin, the query or the wrapper of its name differ", () => {
    expect(
      [
        "    at async Cart.render (https://app.test/assets/app.js?v=2:10:5)",
        "render@https://staging.app.test/assets/app.js:88:1",
      ].map((line) => signatureOf(line)),
    ).toEqual(["render@/assets/app.js", "render@/assets/app.js"]);
  });

  it.each([
    ["/assets/main.9f2c1b3d.js", "/assets/main.a1b2c3d4.js"],
    ["/assets/451.a1b2c3d4.chunk.js", "/assets/902.0f9e8d7c.chunk.js"],
    [
      "/blobs/9f1c2a3b-4d5e-6f70-8192-a3b4c5d6e7f8.js",
      "/blobs/00000000-1111-2222-3333-444444444444.js",
    ],
  ])("should sign a frame in %s and in %s alike", (first, second) => {
    expect(signatureOf(`    at load (https://app.test${second}:1:1)`)).toBe(
      signatureOf(`    at load (https://app.test${first}:1:1)`),
    );
  });

  it("should read each cause with its title after the frames of the error", () => {
    expect(
      parseJavaScriptStackTrace(
        [
          "Error: checkout failed",
          "    at pay (/app/src/pay.ts:2:1)",
          "Caused by: TypeError: bad total",
          "    at total (/app/src/total.ts:1:1)",
          "Caused by: RangeError: out of range",
        ].join("\n"),
      ),
    ).toMatchObject({
      title: "Error: checkout failed",
      frames: [{ callee: "pay" }],
      causes: [
        { title: "TypeError: bad total", frames: [{ callee: "total" }] },
        { title: "RangeError: out of range", frames: [] },
      ],
    });
  });

  it("should read nothing from a message without a stack", () => {
    expect(parseJavaScriptStackTrace("Something went wrong")).toEqual({
      title: "",
      frames: [],
      causes: [],
    });
  });
});
