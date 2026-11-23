import { severitySchema } from "@openperf/shared";

import {
  queryArray,
  searchText,
  stringList,
  telemetryIdFilter,
  windowQueryDto,
} from "../../../common/schema";

export const logFilterDto = windowQueryDto.extend({
  message: searchText,
  environment: stringList,
  sessionId: telemetryIdFilter,
  severity: queryArray(severitySchema).optional(),
  traceId: telemetryIdFilter,
});
