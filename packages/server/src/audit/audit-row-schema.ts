import { auditActionSchema, auditOutcomeSchema, auditSourceSchema } from "@openperf/shared";
import { z } from "zod";

import { auditActorTypeSchema } from "./audit-actor-type-schema";

export const auditRowSchema = z.object({
  id: z.string(),
  occurred_at: z.string(),
  project_id: z.string(),
  actor_type: auditActorTypeSchema,
  actor_id: z.string(),
  actor_label: z.string(),
  oauth_client_id: z.string(),
  oauth_client_name: z.string(),
  source: auditSourceSchema,
  action: auditActionSchema,
  target_type: z.string(),
  target_id: z.string(),
  target_label: z.string(),
  outcome: auditOutcomeSchema,
  error_code: z.string(),
  duration_ms: z.number().nullable(),
  ip: z.string(),
  user_agent: z.string(),
  request_id: z.string(),
  details: z.string(),
});
