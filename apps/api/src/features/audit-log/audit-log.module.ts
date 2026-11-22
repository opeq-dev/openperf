import { Module } from "@nestjs/common";

import { ClickhouseModule } from "../../common/stores";
import { AuditLogController } from "./audit-log.controller";
import { AuditLogService } from "./audit-log.service";

@Module({
  imports: [ClickhouseModule],
  controllers: [AuditLogController],
  providers: [AuditLogService],
})
export class AuditLogModule {}
