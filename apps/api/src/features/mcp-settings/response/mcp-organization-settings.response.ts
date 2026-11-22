import { z } from "zod";

export const mcpOrganizationSettingsResponse = z
  .object({ organizationId: z.string(), mcpEnabled: z.boolean() })
  .meta({ id: "McpOrganizationSettings" });

export type McpOrganizationSettings = z.infer<typeof mcpOrganizationSettingsResponse>;
