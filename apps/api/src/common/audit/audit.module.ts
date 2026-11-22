import { Module } from "@nestjs/common";

import { ClickhouseModule } from "../stores";
import { AuditService } from "./audit.service";

@Module({
  imports: [ClickhouseModule],
  providers: [AuditService],
  exports: [AuditService],
})
export class AuditModule {}
