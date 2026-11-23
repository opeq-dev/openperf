import { z } from "zod";

export const replaySummarySchema = z
  .object({
    projectId: z.string(),
    sessionId: z.string(),
    startedAt: z.iso.datetime(),
    endedAt: z.iso.datetime(),
    durationMs: z.number(),
    activeMs: z.number(),
    clickCount: z.number().int(),
    errorCount: z.number().int(),
    segmentCount: z.number().int(),
    url: z.string(),
    environment: z.string(),
    release: z.string(),
    browserName: z.string(),
    browserVersion: z.string(),
    osName: z.string(),
    viewport: z.object({ width: z.number().int(), height: z.number().int() }),
    user: z
      .object({
        id: z.string(),
        name: z.string(),
        email: z.string(),
        avatar: z.string(),
        url: z.string(),
      })
      .nullable(),
  })
  .meta({ id: "ReplaySummary" });

export type ReplaySummary = z.infer<typeof replaySummarySchema>;
