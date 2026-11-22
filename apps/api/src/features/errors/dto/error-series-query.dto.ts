import { z } from "zod";

import { bucketsQuery, timeRangeSchema } from "../../../common/schema";

export const errorSeriesQueryDto = timeRangeSchema.extend({
  buckets: bucketsQuery(80),
});

export type ErrorSeriesQuery = z.infer<typeof errorSeriesQueryDto>;
