import { z } from "zod";

export const queueBatchSchema = z.object({
  id: z.string(),
  owner: z.string(),
  rejections: z.number().int().nonnegative(),
  firstRejectedAt: z.number().optional(),
  failedAt: z.number().optional(),
  landed: z.array(z.string()).default([]),
});

export type QueueBatch = { entries: string[] } & z.infer<typeof queueBatchSchema>;
