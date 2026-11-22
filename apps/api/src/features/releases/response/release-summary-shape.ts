import { releaseRatesSchema, releaseStatusSchema } from "@openperf/server/releases";
import { z } from "zod";

export const releaseSummaryShape = {
  status: releaseStatusSchema,
  current: releaseRatesSchema,
  previous: releaseRatesSchema.nullable(),
  firstSeenAt: z.iso.datetime().nullable(),
  lastSeenAt: z.iso.datetime().nullable(),
  adoption: z.array(z.number().int()),
};
