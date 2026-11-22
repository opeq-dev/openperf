import { auditActions } from "@openperf/shared";

import type { AuditLogSearch } from "../api";
import { auditActionCategories, auditRangeDays } from "../constants";

interface ToAuditEventQueryParams {
  now: number;
  search: AuditLogSearch;
}

export const toAuditEventQuery = ({ now, search }: ToAuditEventQueryParams) => ({
  from: new Date(now - auditRangeDays[search.range ?? "30d"] * 86_400_000).toISOString(),
  actorId: search.actorId,
  action: search.category
    ? auditActions.filter((action) => auditActionCategories[action] === search.category)
    : undefined,
  source: search.source ? [search.source] : undefined,
});
