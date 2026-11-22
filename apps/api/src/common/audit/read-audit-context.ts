import type { AuditContext } from "@openperf/server/audit";

import { auditRequests } from "./audit-requests";
import { getAuditContext } from "./get-audit-context";

export const readAuditContext = (): AuditContext => {
  const request = auditRequests.getStore();

  if (!request) {
    throw new Error("An audit event needs a request or an explicit context");
  }

  return getAuditContext(request);
};
