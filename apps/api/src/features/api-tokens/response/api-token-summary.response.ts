import { z } from "zod";

import { dateTimeSchema } from "../../../common/schema";
import { apiTokenScopeSchema } from "../dto";

export const apiTokenSummaryResponse = z
  .object({
    id: z.string(),
    name: z.string(),
    scope: apiTokenScopeSchema,
    start: z.string(),
    createdBy: z.object({ id: z.string(), name: z.string() }).nullable(),
    expiresAt: dateTimeSchema.nullable(),
    lastUsedAt: dateTimeSchema.nullable(),
    createdAt: dateTimeSchema,
  })
  .meta({ id: "ApiTokenSummary" });
