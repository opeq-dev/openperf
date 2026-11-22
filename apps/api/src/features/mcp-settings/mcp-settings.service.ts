import { Injectable } from "@nestjs/common";
import { InjectDrizzle } from "@nestjs/drizzle";
import { findOrganizationSettings } from "@openperf/server/access";
import { type Database, member, organizationSetting } from "@openperf/server/postgres";
import { eq } from "drizzle-orm";

import { AuditService, buildChanges } from "../../common/audit";
import type { McpSettingsUpdate } from "./dto";
import type { McpOrganizationSettings, McpSettings } from "./response";

interface UpdateParams extends McpSettingsUpdate {
  organizationId: string;
}

@Injectable()
export class McpSettingsService {
  constructor(
    @InjectDrizzle() private readonly database: Database,
    private readonly auditLog: AuditService,
  ) {}

  async find(organizationId: string): Promise<McpSettings> {
    const settings = await findOrganizationSettings({ database: this.database, organizationId });

    return { enabled: settings.mcpEnabled };
  }

  async findOrganizations(userId: string): Promise<McpOrganizationSettings[]> {
    const rows = await this.database
      .select({
        organizationId: member.organizationId,
        mcpEnabled: organizationSetting.mcpEnabled,
      })
      .from(member)
      .leftJoin(organizationSetting, eq(organizationSetting.organizationId, member.organizationId))
      .where(eq(member.userId, userId));

    return rows.map((row) => ({
      organizationId: row.organizationId,
      mcpEnabled: row.mcpEnabled ?? false,
    }));
  }

  async update({ organizationId, enabled }: UpdateParams): Promise<McpSettings> {
    const settings = await findOrganizationSettings({ database: this.database, organizationId });

    const [row] = await this.database
      .insert(organizationSetting)
      .values({ organizationId, mcpEnabled: enabled })
      .onConflictDoUpdate({
        target: organizationSetting.organizationId,
        set: { mcpEnabled: enabled },
      })
      .returning();

    const after = { enabled: row?.mcpEnabled ?? false };

    await this.auditLog.record({
      action: "mcp_settings.updated",
      details: buildChanges({ enabled: settings.mcpEnabled }, after),
    });

    return after;
  }
}
