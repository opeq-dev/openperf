import type { WaterfallMarker } from "@openperf/deft";

import type { LogEvent, TraceError } from "@/libs/api";

interface GetSpanMarkersParams {
  errors: readonly Pick<TraceError, "id" | "spanId" | "timestamp">[];
  logs: readonly Pick<LogEvent, "id" | "spanId" | "timestamp">[];
  startTime: string;
}

export const getSpanMarkers = (trace: GetSpanMarkersParams): Map<string, WaterfallMarker[]> => {
  const start = Date.parse(trace.startTime);
  const markers = [
    ...trace.logs.map((log) => ({
      id: log.id,
      kind: "log" as const,
      spanId: log.spanId,
      time: log.timestamp,
    })),
    ...trace.errors.map((error) => ({
      id: error.id,
      kind: "error" as const,
      spanId: error.spanId,
      time: error.timestamp,
    })),
  ].filter((marker) => marker.spanId !== null);

  return new Map(
    [...new Set(markers.map((marker) => marker.spanId ?? ""))].map((spanId) => [
      spanId,
      markers
        .filter((marker) => marker.spanId === spanId)
        .map((marker) => ({
          at: Date.parse(marker.time) - start,
          id: marker.id,
          kind: marker.kind,
        })),
    ]),
  );
};
