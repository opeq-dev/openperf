import { z } from "zod";

export const mcpSettingsResponse = z.object({ enabled: z.boolean() }).meta({ id: "McpSettings" });

export type McpSettings = z.infer<typeof mcpSettingsResponse>;
