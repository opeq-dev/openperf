import { z } from "zod";

import { bucketsQuery } from "../../../common/schema";
import { traceFilterDto } from "./trace-filter.dto";

export const traceSeriesQueryDto = traceFilterDto.extend({
  buckets: bucketsQuery(60),
});

export type TraceSeriesQuery = z.infer<typeof traceSeriesQueryDto>;
