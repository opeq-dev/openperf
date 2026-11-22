import { Injectable } from "@nestjs/common";
import { findAuditEvent, listAuditEvents } from "@openperf/server/audit";

import { buildApiError, requireFound } from "../../common/http";
import { ClickhouseConnection } from "../../common/stores";
import type { AuditEventQuery } from "./dto";

@Injectable()
export class AuditLogService {
  constructor(private readonly clickhouse: ClickhouseConnection) {}

  async list(organizationId: string, query: AuditEventQuery) {
    return listAuditEvents({
      clickhouse: this.clickhouse,
      organizationId,
      filter: {
        from: query.from,
        to: query.to,
        actorId: query.actorId,
        actions: query.action,
        sources: query.source,
      },
      cursor: query.cursor,
      limit: query.limit,
    });
  }

  async find(organizationId: string, id: string) {
    return requireFound(
      await findAuditEvent({ clickhouse: this.clickhouse, organizationId, id }),
      buildApiError("AUDIT_EVENT_NOT_FOUND", "Audit event not found"),
    );
  }
}
