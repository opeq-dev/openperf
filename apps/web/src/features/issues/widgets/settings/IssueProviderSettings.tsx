import { useLingui } from "@lingui/react/macro";

import { ProviderSettings } from "@/features/integrations/widgets";

import type { IssueProviderId } from "../../types";
import { IssueSettingsSection } from "./IssueSettingsSection";

interface IssueProviderSettingsProps {
  provider: IssueProviderId;
}

export const IssueProviderSettings = ({ provider }: IssueProviderSettingsProps) => {
  const { t } = useLingui();

  return (
    <ProviderSettings
      disconnectDescription={t`Errors can no longer create issues in this workspace. Issues already linked stay linked.`}
      emptyDescription={t`Connect a workspace to create issues from errors.`}
      emptyTitle={t`No workspace connected`}
      provider={provider}
      title={t`Workspace`}
    >
      {(integration) => <IssueSettingsSection integration={integration} />}
    </ProviderSettings>
  );
};
