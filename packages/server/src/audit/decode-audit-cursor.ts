import { z } from "zod";

import { AuditError } from "./audit-error";
import type { AuditCursor } from "./types";

const auditCursorSchema = z.object({ ms: z.number().int(), id: z.string().min(1) });

export const decodeAuditCursor = (cursor: string): AuditCursor => {
  try {
    return auditCursorSchema.parse(JSON.parse(Buffer.from(cursor, "base64url").toString("utf8")));
  } catch {
    throw new AuditError("CURSOR_INVALID", "Invalid cursor");
  }
};
