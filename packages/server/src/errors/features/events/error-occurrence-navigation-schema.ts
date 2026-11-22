import { z } from "zod";

import { errorOccurrenceSchema } from "./error-occurrence-schema";

export const errorOccurrenceNavigationSchema = z
  .object({
    occurrence: errorOccurrenceSchema.nullable(),
    newerId: z.string().nullable(),
    olderId: z.string().nullable(),
    position: z.number().int(),
    total: z.number().int(),
  })
  .meta({ id: "ErrorOccurrenceNavigation" });

export type ErrorOccurrenceNavigation = z.infer<typeof errorOccurrenceNavigationSchema>;
