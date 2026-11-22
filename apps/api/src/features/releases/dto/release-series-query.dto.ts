import { z } from "zod";

import { bucketsQuery, stringList, timeRangeSchema } from "../../../common/schema";

export const releaseSeriesQueryDto = timeRangeSchema.extend({
  environment: stringList,
  buckets: bucketsQuery(60),
});

export type ReleaseSeriesQuery = z.infer<typeof releaseSeriesQueryDto>;
