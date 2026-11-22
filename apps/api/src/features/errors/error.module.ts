import { Module } from "@nestjs/common";

import { ClickhouseModule } from "../../common/stores";
import { IntegrationModule } from "../integrations";
import { OrganizationModule } from "../organizations";
import { ErrorGroupService } from "./error-group.service";
import { ErrorIssueService } from "./error-issue.service";
import { ErrorController } from "./error.controller";

@Module({
  imports: [ClickhouseModule, IntegrationModule, OrganizationModule],
  controllers: [ErrorController],
  providers: [ErrorGroupService, ErrorIssueService],
  exports: [ErrorGroupService],
})
export class ErrorModule {}
