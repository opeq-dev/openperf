import { z } from "zod";

export const clientResultSchema = z.object({
  bytes: z.number(),
  failed: z.number(),
  firstError: z.string(),
  latencies: z.array(z.number()),
  ok: z.number(),
});

export type ClientResult = z.infer<typeof clientResultSchema>;
