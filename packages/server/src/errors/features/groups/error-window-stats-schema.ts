import { z } from "zod";

export const errorWindowStatsSchema = z
  .object({
    events: z.number().int(),
    previousEvents: z.number().int(),
    users: z.number().int(),
  })
  .meta({ id: "ErrorWindowStats" });

export type ErrorWindowStats = z.infer<typeof errorWindowStatsSchema>;
