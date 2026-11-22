import { z } from "zod";

import { timeRangeSchema } from "../../../common/schema";

export const errorOccurrenceQueryDto = timeRangeSchema
  .extend({
    eventId: z.string().min(1).optional(),
    bucketFrom: z.iso.datetime().optional(),
    bucketTo: z.iso.datetime().optional(),
  })
  .refine(
    (value) =>
      !value.bucketFrom ||
      !value.bucketTo ||
      Date.parse(value.bucketFrom) < Date.parse(value.bucketTo),
    { message: "bucketFrom must precede bucketTo", path: ["bucketFrom"] },
  );

export type ErrorOccurrenceQuery = z.infer<typeof errorOccurrenceQueryDto>;
