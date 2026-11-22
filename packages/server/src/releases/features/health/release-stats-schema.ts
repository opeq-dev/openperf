import { z } from "zod";

export const releaseStatsSchema = z
  .object({
    errors: z.number().int(),
    transactions: z.number().int(),
    failureRate: z.number(),
    errorsPerK: z.number(),
    firstSeenAt: z.iso.datetime().nullable(),
    lastSeenAt: z.iso.datetime().nullable(),
    users: z.number().int(),
    issues: z.number().int(),
    affectedUsers: z.number().int(),
    newIssues: z.number().int(),
    p50Ms: z.number().nullable(),
    p95Ms: z.number().nullable(),
  })
  .meta({ id: "ReleaseStats" });

export type ReleaseStats = z.infer<typeof releaseStatsSchema>;
