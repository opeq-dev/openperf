import { errorGroupStatusSchema } from "@openperf/shared";
import { z } from "zod";

export const errorStatusUpdateDto = z
  .object({
    ids: z.array(z.string().min(1)).min(1).max(200),
    status: errorGroupStatusSchema,
  })
  .meta({ id: "ErrorStatusUpdate" });

export type ErrorStatusUpdate = z.infer<typeof errorStatusUpdateDto>;
