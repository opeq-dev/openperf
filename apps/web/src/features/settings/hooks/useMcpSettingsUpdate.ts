import { useLingui } from "@lingui/react/macro";
import { useMutation } from "@tanstack/react-query";

import { matchOperation, type McpSettingsUpdate, mcpSettingsUpdate } from "@/libs/api";

export const useMcpSettingsUpdate = () => {
  const { t } = useLingui();

  return useMutation({
    mutationFn: async (body: McpSettingsUpdate) => {
      const { data } = await mcpSettingsUpdate({ body, throwOnError: true });
      return data;
    },
    meta: {
      errorTitle: t`Could not update the MCP server`,
      invalidates: matchOperation("mcpSettingsFind"),
    },
  });
};
