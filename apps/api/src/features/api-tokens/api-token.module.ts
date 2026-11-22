import { Module } from "@nestjs/common";

import { AuditModule } from "../../common/audit";
import { ApiTokenController } from "./api-token.controller";
import { ApiTokenService } from "./api-token.service";

@Module({
  imports: [AuditModule],
  controllers: [ApiTokenController],
  providers: [ApiTokenService],
})
export class ApiTokenModule {}
