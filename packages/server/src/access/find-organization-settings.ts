import { eq } from "drizzle-orm";

import { type Database, organizationSetting } from "../platform/postgres";
import { DEFAULT_ORGANIZATION_SETTINGS } from "./constants";
import type { OrganizationSettings } from "./types";

interface FindOrganizationSettingsParams {
  database: Database;
  organizationId: string;
}

export const findOrganizationSettings = async ({
  database,
  organizationId,
}: FindOrganizationSettingsParams): Promise<OrganizationSettings> => {
  const [row] = await database
    .select({ mcpEnabled: organizationSetting.mcpEnabled })
    .from(organizationSetting)
    .where(eq(organizationSetting.organizationId, organizationId))
    .limit(1);

  return row ?? DEFAULT_ORGANIZATION_SETTINGS;
};
