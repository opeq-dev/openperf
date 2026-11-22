import { z } from "zod";

import { errorOccurrenceSummarySchema } from "../errors";

export const traceErrorSchema = errorOccurrenceSummarySchema
  .extend({ groupId: z.string().nullable() })
  .meta({ id: "TraceError" });
