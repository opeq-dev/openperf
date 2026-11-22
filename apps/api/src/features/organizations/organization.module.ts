import { Module } from "@nestjs/common";

import { AuditModule } from "../../common/audit";
import { ImageModule } from "../../common/images";
import { OrganizationController } from "./organization.controller";
import { OrganizationService } from "./organization.service";
import { RequestScope } from "./request-scope";

@Module({
  imports: [AuditModule, ImageModule],
  controllers: [OrganizationController],
  providers: [OrganizationService, RequestScope],
  exports: [OrganizationService, RequestScope],
})
export class OrganizationModule {}
