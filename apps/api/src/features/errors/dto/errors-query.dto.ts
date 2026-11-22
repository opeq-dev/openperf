import { errorGroupSorts } from "@openperf/server/errors";
import { errorLevelSchema, platformSchema } from "@openperf/server/otlp";
import { errorGroupStatusSchema } from "@openperf/shared";
import { z } from "zod";

import {
  offsetPageShape,
  queryArray,
  searchText,
  sortOrderSchema,
  stringList,
  windowQueryDto,
} from "../../../common/schema";

export const errorsFilterDto = windowQueryDto.extend({
  message: searchText,
  environment: stringList,
  service: stringList,
  release: stringList,
  level: queryArray(errorLevelSchema).optional(),
  handled: queryArray(
    z.enum(["handled", "unhandled"]).meta({ id: "ErrorHandledFilter" }),
  ).optional(),
  platform: queryArray(platformSchema).optional(),
  status: queryArray(errorGroupStatusSchema).optional(),
});

export const errorsQueryDto = errorsFilterDto.extend({
  sort: z.enum(errorGroupSorts).meta({ id: "ErrorSort" }).default("lastSeen"),
  order: sortOrderSchema.default("desc"),
  ...offsetPageShape,
});

export type ErrorsQuery = z.infer<typeof errorsQueryDto>;
