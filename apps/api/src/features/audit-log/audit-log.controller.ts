import { Controller, Get, Param, Query } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { auditEventSchema } from "@openperf/server/audit";

import { Access, Actor, type UserActor } from "../../common/auth";
import { ApiErrors, ApiResult } from "../../common/http";
import { cursorPage } from "../../common/schema";
import { AuditLogService } from "./audit-log.service";
import { type AuditEventQuery, auditEventQueryDto } from "./dto";

@ApiErrors()
@ApiTags("Audit log")
@Access("owner")
@Controller("api/v1/audit-log")
export class AuditLogController {
  constructor(private readonly auditLog: AuditLogService) {}

  @Get("events")
  @ApiOperation({
    summary: "List audit events",
    description:
      "Returns a cursor-paginated list of audit log events for the organization. Requires owner access.",
  })
  @ApiResult(cursorPage(auditEventSchema))
  async findEvents(
    @Query({ schema: auditEventQueryDto }) query: AuditEventQuery,
    @Actor() actor: UserActor,
  ) {
    return this.auditLog.list(actor.organizationId, query);
  }

  @Get("events/:id")
  @ApiOperation({
    summary: "Get an audit event",
    description: "Returns one audit log event by ID. Requires owner access.",
  })
  @ApiResult(auditEventSchema)
  async findEvent(@Param("id") id: string, @Actor() actor: UserActor) {
    return this.auditLog.find(actor.organizationId, id);
  }
}
