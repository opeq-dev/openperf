import { useLingui } from "@lingui/react/macro";
import { useParams } from "@tanstack/react-router";

import { isAlertProvider } from "@/features/alerts/libs";
import { AlertChannelsSection } from "@/features/alerts/widgets";
import { providerMeta } from "@/features/integrations/constants";
import { useConnectResultToast } from "@/features/integrations/hooks";
import { isIssueProvider } from "@/features/issues/libs";
import { IssueProviderSettings } from "@/features/issues/widgets";
import { isCodeProvider } from "@/features/source-control/libs";
import { CodeProviderSettings } from "@/features/source-control/widgets";

import { SettingsPage } from "../components";

export const SettingsIntegrationPage = () => {
  const { t, i18n } = useLingui();

  const { integration: provider } = useParams({
    from: "/$organizationSlug/settings/organization/integrations/$integration",
  });

  const label = i18n._(providerMeta[provider].label);
  useConnectResultToast(
    isAlertProvider(provider)
      ? {
          title: t`Channel connected`,
          description: t`Pick it as a channel when you create an alert.`,
        }
      : {
          title: t`${label} connected`,
          description: isIssueProvider(provider)
            ? t`Create issues right from the error page.`
            : t`Add code mappings to link stack frames to source.`,
        },
  );

  return (
    <SettingsPage
      parent={{
        label: t`Integrations`,
        to: "/$organizationSlug/settings/organization/integrations",
      }}
      title={label}
    >
      {isAlertProvider(provider) && <AlertChannelsSection provider={provider} />}
      {isIssueProvider(provider) && <IssueProviderSettings provider={provider} />}
      {isCodeProvider(provider) && <CodeProviderSettings provider={provider} />}
    </SettingsPage>
  );
};
