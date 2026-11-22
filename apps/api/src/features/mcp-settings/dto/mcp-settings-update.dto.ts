import { z } from "zod";

export const mcpSettingsUpdateDto = z
  .object({ enabled: z.boolean() })
  .meta({ id: "McpSettingsUpdate" });

export type McpSettingsUpdate = z.infer<typeof mcpSettingsUpdateDto>;
