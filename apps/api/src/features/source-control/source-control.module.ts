import { Module } from "@nestjs/common";

import { AuditModule } from "../../common/audit";
import { CacheModule, ClickhouseModule } from "../../common/stores";
import { ErrorModule } from "../errors";
import { IntegrationModule } from "../integrations";
import { OrganizationModule } from "../organizations";
import { ReleaseModule } from "../releases";
import { CodeMappingController } from "./code-mapping.controller";
import { CodeMappingService } from "./code-mapping.service";
import { ErrorCommitController } from "./error-commit.controller";
import { ReleaseCommitController } from "./release-commit.controller";
import { ReleaseCommitService } from "./release-commit.service";
import { SuspectCommitService } from "./suspect-commit.service";
import { VersionRefService } from "./version-ref.service";

@Module({
  imports: [
    AuditModule,
    CacheModule,
    ClickhouseModule,
    ErrorModule,
    IntegrationModule,
    OrganizationModule,
    ReleaseModule,
  ],
  controllers: [CodeMappingController, ReleaseCommitController, ErrorCommitController],
  providers: [CodeMappingService, VersionRefService, ReleaseCommitService, SuspectCommitService],
})
export class SourceControlModule {}
