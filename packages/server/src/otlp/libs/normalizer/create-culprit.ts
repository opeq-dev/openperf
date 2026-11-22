import type { StackFrame } from "@openperf/stacktrace";

interface CreateCulpritParams {
  frames: readonly StackFrame[];
  transaction: null | string;
}

export const createCulprit = ({ frames, transaction }: CreateCulpritParams): null | string => {
  const frame = frames.find((candidate) => candidate.inApp) ?? frames[0];

  if (!frame) {
    return transaction;
  }

  if (!frame.callee) {
    return frame.file;
  }

  return frame.file ? `${frame.callee} (${frame.file})` : frame.callee;
};
