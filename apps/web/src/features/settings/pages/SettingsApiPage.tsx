import { useLingui } from "@lingui/react/macro";

import { useOrganizationRole } from "@/features/organizations/hooks";

import { SettingsPage } from "../components";
import { ApiTokensSection, McpSection, WebhooksSection } from "../widgets";

export const SettingsApiPage = () => {
  const { t } = useLingui();
  const role = useOrganizationRole();

  return (
    <SettingsPage description={t`Tokens, MCP server and webhooks.`} title={t`API`}>
      <ApiTokensSection />
      <McpSection />
      {role.isOwner && <WebhooksSection />}
    </SettingsPage>
  );
};
