import { Module } from "@nestjs/common";

import { AuditModule } from "../../common/audit";
import { JobsModule } from "../../common/jobs";
import { ClickhouseModule } from "../../common/stores";
import { ErrorModule } from "../errors";
import { OrganizationModule } from "../organizations";
import { SourceMapModule } from "../source-maps";
import { DeployService } from "./deploy.service";
import { ErrorReleaseController } from "./error-release.controller";
import { ErrorReleaseService } from "./error-release.service";
import { ReleaseHealthController } from "./release-health.controller";
import { ReleaseHealthService } from "./release-health.service";
import { ReleaseOverviewService } from "./release-overview.service";
import { ReleaseProjectService } from "./release-project.service";
import { ReleaseController } from "./release.controller";
import { ReleaseService } from "./release.service";

@Module({
  imports: [
    AuditModule,
    JobsModule,
    ClickhouseModule,
    OrganizationModule,
    ErrorModule,
    SourceMapModule,
  ],
  controllers: [ReleaseController, ReleaseHealthController, ErrorReleaseController],
  providers: [
    ReleaseService,
    ReleaseProjectService,
    ReleaseOverviewService,
    ReleaseHealthService,
    DeployService,
    ErrorReleaseService,
  ],
  exports: [ReleaseService, ReleaseProjectService, ErrorReleaseService],
})
export class ReleaseModule {}
