import { STACK_TRACE_LIMIT } from "./constants";

export const raiseStackTraceLimit = (): void => {
  if (Error.stackTraceLimit < STACK_TRACE_LIMIT) {
    Reflect.set(Error, "stackTraceLimit", STACK_TRACE_LIMIT);
  }
};
