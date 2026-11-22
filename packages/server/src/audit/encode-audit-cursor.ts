import type { AuditCursor } from "./types";

export const encodeAuditCursor = (cursor: AuditCursor) =>
  Buffer.from(JSON.stringify(cursor)).toString("base64url");
