import type { CapturedError, ErrorCaptureOptions } from "../../types";

export const memoizeBeforeSend = (
  beforeSend: NonNullable<ErrorCaptureOptions["beforeSend"]>,
): NonNullable<ErrorCaptureOptions["beforeSend"]> => {
  const results = new WeakMap<object, CapturedError | null>();

  return (captured) => {
    const key = typeof captured.error === "object" ? captured.error : null;

    if (key && results.has(key)) {
      return results.get(key) ?? null;
    }

    const result = beforeSend(captured);

    if (key) {
      results.set(key, result);
    }

    return result;
  };
};
