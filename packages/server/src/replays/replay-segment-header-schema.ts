import { REPLAY_LABEL_MAX_LENGTH, REPLAY_URL_MAX_LENGTH } from "@openperf/shared/replays";
import { z } from "zod";

import { REPLAY_MAX_SEGMENT, REPLAY_MAX_SEGMENT_SPAN_MS } from "./constants";
import { replaySessionIdSchema } from "./replay-session-id-schema";

const count = z.number().int().min(0).max(1_000_000);

const label = z.string().max(REPLAY_LABEL_MAX_LENGTH);

const address = z.string().max(REPLAY_URL_MAX_LENGTH);

export const replaySegmentHeaderSchema = z.object({
  activeMs: z.number().int().min(0).max(REPLAY_MAX_SEGMENT_SPAN_MS),
  clicks: count,
  endedAt: z.number().int(),
  environment: label.optional(),
  errors: count,
  release: label.optional(),
  segment: z.number().int().min(0).max(REPLAY_MAX_SEGMENT),
  sessionId: replaySessionIdSchema,
  startedAt: z.number().int(),
  url: address,
  user: z
    .object({
      avatar: address.optional(),
      email: label.optional(),
      id: label.optional(),
      name: label.optional(),
      url: address.optional(),
    })
    .optional(),
  viewport: z.object({
    height: z.number().int().min(0).max(65_535),
    width: z.number().int().min(0).max(65_535),
  }),
});

export type ReplaySegmentHeader = z.infer<typeof replaySegmentHeaderSchema>;
