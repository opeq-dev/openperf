import { z } from "zod";

import { auditActions } from "./constants";

export const auditActionSchema = z.enum(auditActions).meta({ id: "AuditAction" });

export type AuditAction = z.infer<typeof auditActionSchema>;
