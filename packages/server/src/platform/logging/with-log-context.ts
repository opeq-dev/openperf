import { logContextStorage } from "./log-context-storage";
import type { LogContext } from "./types";

export const withLogContext = <Result>(context: LogContext, callback: () => Result): Result => {
  return logContextStorage.run({ ...context }, callback);
};
