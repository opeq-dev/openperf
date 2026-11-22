import { z } from "zod";

export const releaseRatesSchema = z
  .object({
    transactions: z.number().int(),
    errors: z.number().int(),
    failureRate: z.number(),
    errorsPerK: z.number(),
    newIssues: z.number().int(),
  })
  .meta({ id: "ReleaseRates" });

export type ReleaseRates = z.infer<typeof releaseRatesSchema>;
