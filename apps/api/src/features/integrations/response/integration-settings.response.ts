import { z } from "zod";

export const integrationSettingsResponse = z
  .object({ defaultTeamId: z.string().nullable() })
  .meta({ id: "IntegrationSettings" });
