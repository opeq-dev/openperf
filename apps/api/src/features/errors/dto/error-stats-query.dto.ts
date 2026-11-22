import { z } from "zod";

import { timeRangeSchema } from "../../../common/schema";

export const errorStatsQueryDto = timeRangeSchema;

export type ErrorStatsQuery = z.infer<typeof errorStatsQueryDto>;
