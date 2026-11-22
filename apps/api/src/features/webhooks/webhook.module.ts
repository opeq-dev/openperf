import { Module } from "@nestjs/common";

import { AuditModule } from "../../common/audit";
import { JobsModule } from "../../common/jobs";
import { WebhookController } from "./webhook.controller";
import { WebhookService } from "./webhook.service";

@Module({
  imports: [AuditModule, JobsModule],
  controllers: [WebhookController],
  providers: [WebhookService],
})
export class WebhookModule {}
