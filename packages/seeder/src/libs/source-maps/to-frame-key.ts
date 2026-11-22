import type { StackFrame } from "@openperf/stacktrace";

export const toFrameKey = (frame: Pick<StackFrame, "callee" | "column" | "file" | "line">) =>
  `${frame.callee ?? ""}@${frame.file}:${frame.line ?? 0}:${frame.column ?? 0}`;
