import { z } from "zod";

const auditActorTypes = ["user", "api_token", "system"] as const;

export const auditActorTypeSchema = z.enum(auditActorTypes).meta({ id: "AuditActorType" });

export type AuditActorType = z.infer<typeof auditActorTypeSchema>;
