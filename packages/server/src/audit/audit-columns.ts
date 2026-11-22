import { auditRowSchema } from "./audit-row-schema";

export const AUDIT_COLUMNS = Object.keys(auditRowSchema.shape).join(", ");
