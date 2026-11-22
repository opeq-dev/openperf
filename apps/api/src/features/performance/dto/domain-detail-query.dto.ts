import { z } from "zod";

import { bucketsQuery, stringList, windowQueryDto } from "../../../common/schema";

export const domainDetailQueryDto = windowQueryDto.extend({
  address: z.string().min(1).max(500),
  environment: stringList,
  buckets: bucketsQuery(80),
});

export type DomainDetailQuery = z.infer<typeof domainDetailQueryDto>;
