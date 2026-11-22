import { z } from "zod";

import { traceFilterDto } from "./trace-filter.dto";

export const traceQueryDto = traceFilterDto.extend({
  cursor: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(200).default(50),
});

export type TraceQuery = z.infer<typeof traceQueryDto>;
