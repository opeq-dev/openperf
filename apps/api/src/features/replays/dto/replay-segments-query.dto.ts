import { REPLAY_MAX_SEGMENT, REPLAY_SEGMENT_BATCH_LIMIT } from "@openperf/server/replays";
import { z } from "zod";

const segment = z.coerce.number().int().min(0).max(REPLAY_MAX_SEGMENT);

export const replaySegmentsQueryDto = z
  .object({ from: segment, to: segment })
  .refine((value) => value.to >= value.from && value.to - value.from < REPLAY_SEGMENT_BATCH_LIMIT, {
    message: `to must follow from by less than ${REPLAY_SEGMENT_BATCH_LIMIT} segments`,
    path: ["to"],
  });

export type ReplaySegmentsQuery = z.infer<typeof replaySegmentsQueryDto>;
