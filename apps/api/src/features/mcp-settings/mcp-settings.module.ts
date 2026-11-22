import { Module } from "@nestjs/common";

import { AuditModule } from "../../common/audit";
import { McpSettingsController } from "./mcp-settings.controller";
import { McpSettingsService } from "./mcp-settings.service";

@Module({
  imports: [AuditModule],
  controllers: [McpSettingsController],
  providers: [McpSettingsService],
})
export class McpSettingsModule {}
