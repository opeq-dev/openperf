import type { TraceDetail } from "@/libs/api";

export const buildTraceLogsSearch = (
  trace: Pick<TraceDetail, "endTime" | "logProjectIds" | "startTime" | "traceId">,
) => {
  const TRACE_LOG_WINDOW_PADDING_MS = 1000;

  return {
    traceId: trace.traceId,
    projectIds: trace.logProjectIds,
    from: new Date(Date.parse(trace.startTime) - TRACE_LOG_WINDOW_PADDING_MS).toISOString(),
    to: new Date(Date.parse(trace.endTime) + TRACE_LOG_WINDOW_PADDING_MS).toISOString(),
  };
};
