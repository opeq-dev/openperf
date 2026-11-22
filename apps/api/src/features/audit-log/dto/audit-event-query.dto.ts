import { auditActionSchema, auditSourceSchema } from "@openperf/shared";
import { z } from "zod";

import { queryArray } from "../../../common/schema";

export const auditEventQueryDto = z.object({
  from: z.iso.datetime().optional(),
  to: z.iso.datetime().optional(),
  actorId: z.string().min(1).optional(),
  action: queryArray(auditActionSchema).optional(),
  source: queryArray(auditSourceSchema).optional(),
  cursor: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(200).default(50),
});

export type AuditEventQuery = z.infer<typeof auditEventQueryDto>;
