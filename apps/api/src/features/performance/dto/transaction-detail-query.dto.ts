import { platformSchema } from "@openperf/server/otlp";
import { z } from "zod";

import { bucketsQuery, stringList, windowQueryDto } from "../../../common/schema";

export const transactionDetailQueryDto = windowQueryDto.extend({
  name: z.string().min(1).max(500),
  environment: stringList,
  platform: platformSchema.default("server"),
  op: z.string().min(1).max(200).optional(),
  buckets: bucketsQuery(80),
});

export type TransactionDetailQuery = z.infer<typeof transactionDetailQueryDto>;
