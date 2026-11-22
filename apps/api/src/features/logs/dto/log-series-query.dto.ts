import { z } from "zod";

import { bucketsQuery } from "../../../common/schema";
import { logFilterDto } from "./log-filter.dto";

export const logSeriesQueryDto = logFilterDto.extend({
  buckets: bucketsQuery(60),
});

export type LogSeriesQuery = z.infer<typeof logSeriesQueryDto>;
