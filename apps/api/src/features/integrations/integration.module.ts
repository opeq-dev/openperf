import { Module } from "@nestjs/common";
import { createIntegrations } from "@openperf/server/integrations";

import { AuditModule } from "../../common/audit";
import { JobsModule } from "../../common/jobs";
import { ENVIRONMENT, type Environment } from "../../config";
import { IntegrationCodeService } from "./integration-code.service";
import { IntegrationInboundService } from "./integration-inbound.service";
import { IntegrationIssueService } from "./integration-issue.service";
import { IntegrationController } from "./integration.controller";
import { IntegrationService } from "./integration.service";
import { INTEGRATIONS } from "./libs";

@Module({
  imports: [AuditModule, JobsModule],
  controllers: [IntegrationController],
  providers: [
    {
      provide: INTEGRATIONS,
      useFactory: (environment: Environment) => createIntegrations({ env: environment }),
      inject: [ENVIRONMENT],
    },
    IntegrationService,
    IntegrationInboundService,
    IntegrationIssueService,
    IntegrationCodeService,
  ],
  exports: [IntegrationIssueService, IntegrationCodeService],
})
export class IntegrationModule {}
