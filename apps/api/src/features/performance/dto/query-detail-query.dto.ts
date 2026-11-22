import { z } from "zod";

import { bucketsQuery, stringList, windowQueryDto } from "../../../common/schema";

export const queryDetailQueryDto = windowQueryDto.extend({
  description: z.string().min(1).max(2000),
  dbSystem: z.string().max(100).default(""),
  environment: stringList,
  buckets: bucketsQuery(80),
});

export type QueryDetailQuery = z.infer<typeof queryDetailQueryDto>;
