import { z } from "zod";

import { bucketsQuery, stringList, windowQueryDto } from "../../../common/schema";

export const overviewQueryDto = windowQueryDto.extend({
  environment: stringList,
  buckets: bucketsQuery(48),
});

export type OverviewQuery = z.infer<typeof overviewQueryDto>;
