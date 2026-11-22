import { z } from "zod";

import { dependencyStatsSchema } from "./dependency-stats-schema";

export const domainGroupSchema = dependencyStatsSchema
  .extend({ serverAddress: z.string(), status4xxRate: z.number(), status5xxRate: z.number() })
  .meta({ id: "DomainGroup" });

export type DomainGroup = z.infer<typeof domainGroupSchema>;
