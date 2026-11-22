import { auditSourceSchema } from "@openperf/shared";
import { z } from "zod";

import { auditCategories, auditRanges } from "../constants";

export const auditLogSearchSchema = z.object({
  actorId: z.string().min(1).optional().catch(undefined),
  category: z.enum(auditCategories).optional().catch(undefined),
  range: z.enum(auditRanges).optional().catch(undefined),
  source: auditSourceSchema.optional().catch(undefined),
});

export type AuditLogSearch = z.infer<typeof auditLogSearchSchema>;
