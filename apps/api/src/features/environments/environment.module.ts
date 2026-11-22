import { Module } from "@nestjs/common";

import { AuditModule } from "../../common/audit";
import { ClickhouseModule } from "../../common/stores";
import { OrganizationModule } from "../organizations";
import { EnvironmentController } from "./environment.controller";
import { EnvironmentService } from "./environment.service";

@Module({
  imports: [AuditModule, ClickhouseModule, OrganizationModule],
  controllers: [EnvironmentController],
  providers: [EnvironmentService],
})
export class EnvironmentModule {}
