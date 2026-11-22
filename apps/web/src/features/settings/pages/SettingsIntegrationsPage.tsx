import { msg } from "@lingui/core/macro";
import { useLingui } from "@lingui/react/macro";

import { AlertProvidersSection } from "@/features/alerts/widgets";
import { ProviderCategorySection } from "@/features/integrations/components";
import type { ProviderInfo } from "@/features/integrations/types";
import { ProviderListItem } from "@/features/integrations/widgets";
import { issueProviders } from "@/features/issues/constants";
import { codeProviders } from "@/features/source-control/constants";
import type { IntegrationCapability } from "@/libs/api";

import { SettingsPage } from "../components";
import type { IntegrationCategory } from "../types";

const integrationCategories: IntegrationCategory[] = [
  {
    id: "alerts",
    title: msg`Alerts`,
  },
  {
    id: "issues",
    title: msg`Issue tracking`,
  },
  {
    id: "code",
    title: msg`Source code`,
  },
];

const categoryProviders = {
  issues: issueProviders,
  code: codeProviders,
} satisfies Record<Exclude<IntegrationCapability, "alerts">, ProviderInfo[]>;

export const SettingsIntegrationsPage = () => {
  const { t, i18n } = useLingui();

  return (
    <SettingsPage description={t`Services connected to this organization.`} title={t`Integrations`}>
      {integrationCategories.map((category) =>
        category.id === "alerts" ? (
          <AlertProvidersSection category={category} key={category.id} />
        ) : (
          <ProviderCategorySection key={category.id} title={i18n._(category.title)}>
            {categoryProviders[category.id].map((provider) => (
              <ProviderListItem key={provider.id} provider={provider} />
            ))}
          </ProviderCategorySection>
        ),
      )}
    </SettingsPage>
  );
};
