import { z } from "zod";

import { TIME_RANGES } from "@/libs/time-window";

const isoTimestamp = z.iso
  .datetime({ offset: true })
  .transform((value) => new Date(Date.parse(value)).toISOString())
  .optional()
  .catch(undefined);

export const timeWindowSchema = z.object({
  from: isoTimestamp,
  to: isoTimestamp,
  range: z.enum(TIME_RANGES).optional().catch(undefined),
});
