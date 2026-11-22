import { z } from "zod";

import { releaseStatsSchema } from "./release-stats-schema";
import { releaseStatusSchema } from "./release-status-schema";

export const releaseProjectHealthSchema = z
  .object({
    projectId: z.string(),
    status: releaseStatusSchema,
    version: z.string(),
    previousVersion: z.string().nullable(),
    current: releaseStatsSchema,
    previous: releaseStatsSchema.nullable(),
  })
  .meta({ id: "ReleaseProjectHealth" });
