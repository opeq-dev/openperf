import type { StackFrame } from "@openperf/stacktrace";
import { describe, expect, it } from "vite-plus/test";

import { groupStackFrames } from "./groupStackFrames";

const buildFrame = (file: string, inApp: boolean): StackFrame => ({
  callee: null,
  column: null,
  file,
  inApp,
  line: null,
  raw: file,
  signature: file,
});

describe("groupStackFrames", () => {
  it("should collapse consecutive library frames into one item with a count", () => {
    expect(
      groupStackFrames([
        buildFrame("app.ts", true),
        buildFrame("node_modules/a.js", false),
        buildFrame("node_modules/b.js", false),
        buildFrame("handler.ts", true),
      ]).map((item) => (item.kind === "frame" ? item.frame.file : item.count)),
    ).toEqual(["app.ts", 2, "handler.ts"]);
  });

  it("should keep every frame when all of them are in the app", () => {
    expect(
      groupStackFrames([buildFrame("a.ts", true), buildFrame("b.ts", true)]).map(
        (item) => item.kind,
      ),
    ).toEqual(["frame", "frame"]);
  });
});
