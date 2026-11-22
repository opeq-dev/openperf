import { isPlainObject } from "radashi";
import { z } from "zod";

export const queueEntrySchema = z.object({
  enqueuedAt: z.number(),
  rows: z.array(z.custom<Record<string, unknown>>((row) => isPlainObject(row))),
});

export type QueueEntry = z.infer<typeof queueEntrySchema>;
