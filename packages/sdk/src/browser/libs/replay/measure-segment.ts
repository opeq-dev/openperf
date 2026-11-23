import { REPLAY_ACTIVITY_GAP_MS } from "@openperf/shared/replays";

import {
  EVENT_TYPE_INCREMENTAL,
  INTERACTION_SOURCES,
  MOUSE_INTERACTION_CLICK,
  SOURCE_MOUSE_INTERACTION,
} from "./constants";
import { readEventField } from "./read-event-field";
import type { ReplayEvent } from "./types";

export interface MeasureSegmentParams {
  events: ReplayEvent[];
  lastInteractionMs: number | undefined;
}

export interface SegmentMeasure {
  activeMs: number;
  clicks: number;
  lastInteractionMs: number | undefined;
}

export const measureSegment = ({
  events,
  lastInteractionMs,
}: MeasureSegmentParams): SegmentMeasure => {
  return events
    .filter((event) => {
      return (
        event.type === EVENT_TYPE_INCREMENTAL &&
        INTERACTION_SOURCES.has(readEventField(event, "source"))
      );
    })
    .reduce<SegmentMeasure>(
      (measure, event) => {
        return {
          activeMs:
            measure.activeMs +
            (measure.lastInteractionMs === undefined
              ? 0
              : Math.min(event.timestamp - measure.lastInteractionMs, REPLAY_ACTIVITY_GAP_MS)),
          clicks:
            measure.clicks +
            Number(
              readEventField(event, "source") === SOURCE_MOUSE_INTERACTION &&
                readEventField(event, "type") === MOUSE_INTERACTION_CLICK,
            ),
          lastInteractionMs: event.timestamp,
        };
      },
      { activeMs: 0, clicks: 0, lastInteractionMs },
    );
};
