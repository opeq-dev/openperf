import { z } from "zod";

import { logFilterDto } from "./log-filter.dto";

export const logQueryDto = logFilterDto.extend({
  cursor: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(500).default(100),
});

export type LogQuery = z.infer<typeof logQueryDto>;
