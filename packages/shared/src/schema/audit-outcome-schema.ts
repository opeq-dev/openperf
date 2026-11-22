import { z } from "zod";

import { auditOutcomes } from "./constants";

export const auditOutcomeSchema = z.enum(auditOutcomes).meta({ id: "AuditOutcome" });

export type AuditOutcome = z.infer<typeof auditOutcomeSchema>;
