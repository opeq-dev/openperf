import { Module } from "@nestjs/common";

import { AuditModule } from "../../common/audit";
import { JobsModule } from "../../common/jobs";
import { AlertRuleController } from "./alert-rule.controller";
import { AlertRuleService } from "./alert-rule.service";

@Module({
  imports: [AuditModule, JobsModule],
  controllers: [AlertRuleController],
  providers: [AlertRuleService],
})
export class AlertRuleModule {}
