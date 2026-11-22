import { isThenable } from "./is-thenable";

export interface RunInSpanParams {
  callback: () => unknown;
  end: () => void;
  fail: (error: unknown) => void;
}

export const runInSpan = ({ callback, end, fail }: RunInSpanParams): unknown => {
  try {
    const result = callback();

    if (isThenable(result)) {
      return result.then(
        (value) => {
          end();
          return value;
        },
        (error: unknown) => {
          fail(error);
          throw error;
        },
      );
    }

    end();
    return result;
  } catch (error) {
    fail(error);
    throw error;
  }
};
