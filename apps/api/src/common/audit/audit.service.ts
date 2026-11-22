import { Injectable } from "@nestjs/common";
import { type AuditContext, type AuditEventInput, recordAuditEvents } from "@openperf/server/audit";

import { ClickhouseConnection } from "../stores";
import { readAuditContext } from "./read-audit-context";

@Injectable()
export class AuditService {
  constructor(private readonly clickhouse: ClickhouseConnection) {}

  record(event: AuditEventInput, context: AuditContext = readAuditContext()) {
    return recordAuditEvents({
      clickhouse: this.clickhouse,
      confirm: true,
      context,
      events: [event],
    });
  }
}
