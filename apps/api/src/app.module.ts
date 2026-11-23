import { type DynamicModule, Module } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";

import { AuthModule, SessionGuard } from "./common/auth";
import { LoggingModule } from "./common/logging";
import { DatabaseModule, RedisModule } from "./common/stores";
import { ConfigModule, type Environment } from "./config";
import { AlertRuleModule } from "./features/alert-rules";
import { ApiTokenModule } from "./features/api-tokens";
import { AuditLogModule } from "./features/audit-log";
import { EnvironmentModule } from "./features/environments";
import { ErrorModule } from "./features/errors";
import { HealthModule } from "./features/health";
import { IntegrationModule } from "./features/integrations";
import { LogModule } from "./features/logs";
import { McpSettingsModule } from "./features/mcp-settings";
import { OrganizationModule } from "./features/organizations";
import { PerformanceModule } from "./features/performance";
import { ProjectModule } from "./features/projects";
import { ReleaseModule } from "./features/releases";
import { ReplayModule } from "./features/replays";
import { SourceControlModule } from "./features/source-control";
import { TraceModule } from "./features/traces";
import { UserModule } from "./features/users";
import { WebhookModule } from "./features/webhooks";

@Module({
  imports: [
    LoggingModule,
    DatabaseModule,
    RedisModule,
    AuthModule,
    LogModule,
    ErrorModule,
    EnvironmentModule,
    TraceModule,
    ReplayModule,
    PerformanceModule,
    OrganizationModule,
    ProjectModule,
    HealthModule,
    ReleaseModule,
    AlertRuleModule,
    IntegrationModule,
    ApiTokenModule,
    AuditLogModule,
    McpSettingsModule,
    SourceControlModule,
    UserModule,
    WebhookModule,
  ],
  providers: [{ provide: APP_GUARD, useClass: SessionGuard }],
})
export class AppModule {
  static forRoot(environment: Environment): DynamicModule {
    return { module: AppModule, imports: [ConfigModule.forRoot(environment)] };
  }
}
