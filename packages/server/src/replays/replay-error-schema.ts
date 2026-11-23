import { z } from "zod";

import { errorOccurrenceSummarySchema } from "../errors";

export const replayErrorSchema = errorOccurrenceSummarySchema
  .extend({ groupId: z.string().nullable() })
  .meta({ id: "ReplayError" });
