import { z } from "zod";

import { dependencyStatsSchema } from "./dependency-stats-schema";

export const queryGroupSchema = dependencyStatsSchema
  .extend({ description: z.string(), dbSystem: z.string() })
  .meta({ id: "QueryGroup" });

export type QueryGroup = z.infer<typeof queryGroupSchema>;
