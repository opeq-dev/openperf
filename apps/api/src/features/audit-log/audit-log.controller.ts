import { Controller, Get, Param, Query } from "@nestjs/common";
import { auditEventSchema } from "@openperf/server/audit";

import { Access, Actor, type UserActor } from "../../common/auth";
import { ApiErrors, ApiResult } from "../../common/http";
import { cursorPage } from "../../common/schema";
import { AuditLogService } from "./audit-log.service";
import { type AuditEventQuery, auditEventQueryDto } from "./dto";

@ApiErrors()
@Access("owner")
@Controller("api/v1/audit-log")
export class AuditLogController {
  constructor(private readonly auditLog: AuditLogService) {}

  @Get("events")
  @ApiResult(cursorPage(auditEventSchema))
  async findEvents(
    @Query({ schema: auditEventQueryDto }) query: AuditEventQuery,
    @Actor() actor: UserActor,
  ) {
    return this.auditLog.list(actor.organizationId, query);
  }

  @Get("events/:id")
  @ApiResult(auditEventSchema)
  async findEvent(@Param("id") id: string, @Actor() actor: UserActor) {
    return this.auditLog.find(actor.organizationId, id);
  }
}
