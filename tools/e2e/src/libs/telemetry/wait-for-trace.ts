import { POLL_OPTIONS } from "../../testing/constants";
import { getTrace } from "./get-trace";
import type { Trace } from "./trace-schema";

export const waitForTrace = async (traceId: string, isComplete: (trace: Trace) => boolean) => {
  const deadline = Date.now() + POLL_OPTIONS.timeout;

  for (;;) {
    const trace = await getTrace(traceId);

    if (trace && isComplete(trace)) {
      return trace;
    }

    if (Date.now() >= deadline) {
      throw new Error(`Trace ${traceId} is not complete yet`);
    }

    await Bun.sleep(POLL_OPTIONS.interval);
  }
};
