import { z } from "zod";

import { auditSources } from "./constants";

export const auditSourceSchema = z.enum(auditSources).meta({ id: "AuditSource" });

export type AuditSource = z.infer<typeof auditSourceSchema>;
