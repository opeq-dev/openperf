import type { StackFrame } from "../types";

export const describeFrames = (frames: readonly StackFrame[]) => {
  return frames.map(({ callee, file, inApp, line }) => {
    return `${callee} ${file}:${line} ${inApp ? "app" : "library"}`;
  });
};
