import type { StackFrame } from "@openperf/stacktrace";

type StackFrameItem =
  | { count: number; index: number; kind: "library" }
  | { frame: StackFrame; index: number; kind: "frame" };

export const groupStackFrames = (frames: readonly StackFrame[]): StackFrameItem[] =>
  frames.flatMap((frame, index): StackFrameItem[] => {
    if (frame.inApp) {
      return [{ kind: "frame", frame, index }];
    }

    if (frames[index - 1]?.inApp === false) {
      return [];
    }

    const end = frames.findIndex((next, position) => position > index && next.inApp);
    return [{ kind: "library", index, count: (end === -1 ? frames.length : end) - index }];
  });
