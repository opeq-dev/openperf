import { REPLAY_MAX_SEGMENT } from "@openperf/server/replays";
import { REPLAY_SEGMENT_BATCH_COUNT } from "@openperf/shared/replays";
import { z } from "zod";

const segment = z.coerce.number().int().min(0).max(REPLAY_MAX_SEGMENT);

export const replaySegmentsQueryDto = z
  .object({ from: segment, to: segment })
  .refine((value) => value.to >= value.from && value.to - value.from < REPLAY_SEGMENT_BATCH_COUNT, {
    message: `to must follow from by less than ${REPLAY_SEGMENT_BATCH_COUNT} segments`,
    path: ["to"],
  });

export type ReplaySegmentsQuery = z.infer<typeof replaySegmentsQueryDto>;
