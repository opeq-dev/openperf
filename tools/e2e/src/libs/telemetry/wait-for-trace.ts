import { vi } from "vite-plus/test";

import { POLL_OPTIONS } from "../../testing/constants";
import { getTrace } from "./get-trace";
import type { Trace } from "./trace-schema";

export const waitForTrace = (traceId: string, isComplete: (trace: Trace) => boolean) =>
  vi.waitFor(async () => {
    const trace = await getTrace(traceId);

    if (!trace || !isComplete(trace)) {
      throw new Error(`Trace ${traceId} is not complete yet`);
    }

    return trace;
  }, POLL_OPTIONS);
