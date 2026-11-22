import { auditActionSchema, auditOutcomeSchema, auditSourceSchema } from "@openperf/shared";
import { z } from "zod";

import { auditActorTypeSchema } from "./audit-actor-type-schema";

export const auditEventSchema = z
  .object({
    id: z.string(),
    occurredAt: z.string(),
    action: auditActionSchema,
    source: auditSourceSchema,
    outcome: auditOutcomeSchema,
    errorCode: z.string().nullable(),
    actor: z.object({ type: auditActorTypeSchema, id: z.string(), label: z.string() }),
    oauthClient: z.object({ id: z.string(), name: z.string() }).nullable(),
    target: z.object({ type: z.string(), id: z.string(), label: z.string() }).nullable(),
    projectId: z.string().nullable(),
    durationMs: z.number().nullable(),
    ip: z.string().nullable(),
    userAgent: z.string().nullable(),
    requestId: z.string().nullable(),
    details: z.record(z.string(), z.unknown()),
  })
  .meta({ id: "AuditEvent" });

export type AuditEvent = z.infer<typeof auditEventSchema>;
