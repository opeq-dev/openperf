import { z } from "zod";

import { queryArray, searchText, stringList, windowQueryDto } from "../../../common/schema";

export const replayQueryDto = windowQueryDto.extend({
  environment: stringList,
  search: searchText,
  outcome: queryArray(z.enum(["errors", "clean"])).optional(),
  cursor: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(200).default(50),
});

export type ReplayQuery = z.infer<typeof replayQueryDto>;
