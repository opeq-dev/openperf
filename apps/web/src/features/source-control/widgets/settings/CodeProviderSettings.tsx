import { useLingui } from "@lingui/react/macro";

import { ProviderSettings } from "@/features/integrations/widgets";

import type { CodeProviderId } from "../../types";
import { CodeMappingsSection } from "./CodeMappingsSection";
import { CodeRepositoriesSection } from "./CodeRepositoriesSection";

interface CodeProviderSettingsProps {
  provider: CodeProviderId;
}

export const CodeProviderSettings = ({ provider }: CodeProviderSettingsProps) => {
  const { t } = useLingui();

  return (
    <ProviderSettings
      disconnectDescription={t`Releases and stack traces stop linking to these repositories. To revoke access, uninstall the app on GitHub too.`}
      emptyDescription={t`Install the app to link releases and stack traces to your code.`}
      emptyTitle={t`No account connected`}
      provider={provider}
      title={t`Account`}
    >
      {(integration) => (
        <>
          <CodeRepositoriesSection integration={integration} />
          <CodeMappingsSection integration={integration} />
        </>
      )}
    </ProviderSettings>
  );
};
