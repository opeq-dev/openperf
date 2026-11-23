import { INACTIVITY_GAP_MS, INACTIVITY_PADDING_MS } from "../constants";
import { readEventField } from "./readEventField";
import type { ReplayPeriod, ReplayRecord } from "./types";

const EVENT_TYPE_INCREMENTAL = 3;

const EVENT_TYPE_CUSTOM = 5;

const INTERACTION_SOURCES = new Set<unknown>([1, 2, 3, 5, 6, 12]);

export const getInactivePeriods = (events: readonly ReplayRecord[]): ReplayPeriod[] => {
  const startMs = events[0]?.timestamp ?? 0;
  const moments = [
    startMs,
    ...events
      .filter((event) => {
        return (
          event.type === EVENT_TYPE_CUSTOM ||
          (event.type === EVENT_TYPE_INCREMENTAL &&
            INTERACTION_SOURCES.has(readEventField(event, "source")))
        );
      })
      .map((event) => event.timestamp),
    events.at(-1)?.timestamp ?? startMs,
  ];

  return moments.flatMap((moment, index) => {
    const previous = moments[index - 1];

    return previous !== undefined && moment - previous > INACTIVITY_GAP_MS
      ? [
          {
            startMs: previous - startMs + INACTIVITY_PADDING_MS,
            endMs: moment - startMs - INACTIVITY_PADDING_MS,
          },
        ]
      : [];
  });
};
