import { platformSchema } from "@openperf/server/otlp";
import { transactionSorts } from "@openperf/server/performance";
import { z } from "zod";

import {
  offsetPageShape,
  queryArray,
  searchText,
  sortOrderSchema,
  stringList,
  windowQueryDto,
} from "../../../common/schema";

const transactionSortSchema = z.enum(transactionSorts).meta({ id: "TransactionSort" });

export const transactionListQueryDto = windowQueryDto.extend({
  transaction: searchText,
  environment: stringList,
  platform: queryArray(platformSchema).optional(),
  op: queryArray(z.string().min(1).max(200)).optional(),
  sort: transactionSortSchema.default("count"),
  order: sortOrderSchema.default("desc"),
  ...offsetPageShape,
});

export type TransactionListQuery = z.infer<typeof transactionListQueryDto>;
