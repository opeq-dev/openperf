import { platformSchema } from "@openperf/server/otlp";
import { dependencySorts } from "@openperf/server/performance";
import { z } from "zod";

import {
  offsetPageShape,
  sortOrderSchema,
  stringList,
  windowQueryDto,
} from "../../../common/schema";

const dependencySortSchema = z.enum(dependencySorts).meta({ id: "DependencySort" });

export const dependencyListQueryDto = windowQueryDto.extend({
  environment: stringList,
  transaction: z.string().min(1).max(500).optional(),
  transactionOp: z.string().min(1).max(200).optional(),
  transactionPlatform: platformSchema.optional(),
  sort: dependencySortSchema.default("timeSpent"),
  order: sortOrderSchema.default("desc"),
  ...offsetPageShape,
});
