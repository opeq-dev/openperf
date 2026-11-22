import { platformSchema } from "@openperf/server/otlp";
import { z } from "zod";

import { queryArray, searchText, stringList, windowQueryDto } from "../../../common/schema";

export const traceFilterDto = windowQueryDto.extend({
  name: searchText,
  environment: stringList,
  platform: queryArray(platformSchema).optional(),
  minDurationMs: z.coerce.number().min(0).max(3_600_000).optional(),
});
