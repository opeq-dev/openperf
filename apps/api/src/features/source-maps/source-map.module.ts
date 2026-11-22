import { Module } from "@nestjs/common";

import { AuditModule } from "../../common/audit";
import { StorageModule } from "../../common/stores";
import { OrganizationModule } from "../organizations";
import { SourceMapController } from "./source-map.controller";
import { SourceMapService } from "./source-map.service";

@Module({
  imports: [AuditModule, OrganizationModule, StorageModule],
  controllers: [SourceMapController],
  providers: [SourceMapService],
})
export class SourceMapModule {}
