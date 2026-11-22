import { errorGroupTriageSchema, errorOccurrenceSummarySchema } from "@openperf/server/errors";
import { z } from "zod";

import { errorGroupIssueResponse } from "./error-group-issue.response";

export const errorGroupDetailResponse = errorGroupTriageSchema
  .extend({
    lastSeenAt: z.iso.datetime().nullable(),
    count: z.number().int(),
    users: z.number().int(),
    environments: z.array(z.string()),
    services: z.array(z.string()),
    sample: errorOccurrenceSummarySchema.nullable(),
    issue: errorGroupIssueResponse.nullable(),
  })
  .meta({ id: "ErrorGroupDetail" });

export type ErrorGroupDetail = z.input<typeof errorGroupDetailResponse>;
