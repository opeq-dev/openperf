import { z } from "zod";

import { releaseProjectHealthSchema } from "./release-project-health-schema";
import { releaseStatsSchema } from "./release-stats-schema";
import { releaseStatusSchema } from "./release-status-schema";

export const releaseHealthSchema = z
  .object({
    total: z.object({
      status: releaseStatusSchema,
      current: releaseStatsSchema,
      previous: releaseStatsSchema.nullable(),
    }),
    projects: z.array(releaseProjectHealthSchema),
  })
  .meta({ id: "ReleaseHealth" });

export type ReleaseHealth = z.infer<typeof releaseHealthSchema>;
