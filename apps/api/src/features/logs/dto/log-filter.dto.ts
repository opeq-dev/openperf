import { severitySchema } from "@openperf/shared";
import { z } from "zod";

import { queryArray, searchText, stringList, windowQueryDto } from "../../../common/schema";

export const logFilterDto = windowQueryDto.extend({
  message: searchText,
  environment: stringList,
  severity: queryArray(severitySchema).optional(),
  traceId: z.string().min(1).max(32).optional(),
});
