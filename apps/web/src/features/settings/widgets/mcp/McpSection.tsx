import { useLingui } from "@lingui/react/macro";
import { List, Section, Switch } from "@openperf/deft";
import { toMcpResourceUrl } from "@openperf/shared";
import { useSuspenseQuery } from "@tanstack/react-query";

import { CopyValue } from "@/components/copy-value";
import { useOrganizationRole } from "@/features/organizations/hooks";
import { readPublicEnv } from "@/functions/isomorphic";
import { mcpSettingsFindOptions } from "@/libs/api";

import { useMcpSettingsUpdate } from "../../hooks";
import { McpConnectDialog } from "./McpConnectDialog";

export const McpSection = () => {
  const { t } = useLingui();
  const role = useOrganizationRole();
  const settings = useSuspenseQuery(mcpSettingsFindOptions());
  const update = useMcpSettingsUpdate();
  const mcpUrl = toMcpResourceUrl(readPublicEnv().mcpOrigin);

  return (
    <Section.Root>
      <Section.Header>
        <Section.Title>{t`MCP server`}</Section.Title>
      </Section.Header>
      <List.Root>
        <List.Field htmlFor="mcp-enabled" label={t`Enable MCP server`}>
          <Switch.Root
            checked={settings.data.enabled}
            disabled={!role.canManage || update.isPending}
            id="mcp-enabled"
            onCheckedChange={(enabled) => update.mutate({ enabled })}
          />
        </List.Field>
        {settings.data.enabled && (
          <List.Field label={t`Server URL`} layout="wrap">
            <CopyValue label={t`Server URL`} value={mcpUrl} variant="field" />
          </List.Field>
        )}
        {settings.data.enabled && (
          <List.Field label={t`Connect an assistant`}>
            <McpConnectDialog url={mcpUrl} />
          </List.Field>
        )}
      </List.Root>
    </Section.Root>
  );
};
