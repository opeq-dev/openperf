import { z } from "zod";

export const integrationSettingsUpdateDto = z
  .object({ defaultTeamId: z.string().min(1).max(128).nullable() })
  .meta({ id: "IntegrationSettingsUpdate" });

export type IntegrationSettingsUpdate = z.infer<typeof integrationSettingsUpdateDto>;
