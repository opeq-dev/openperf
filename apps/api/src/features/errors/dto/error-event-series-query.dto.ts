import type { z } from "zod";

import { bucketsQuery } from "../../../common/schema";
import { errorsFilterDto } from "./errors-query.dto";

export const errorEventSeriesQueryDto = errorsFilterDto.extend({ buckets: bucketsQuery(48) });

export type ErrorEventSeriesQuery = z.infer<typeof errorEventSeriesQueryDto>;
