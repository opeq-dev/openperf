import { createFileRoute } from "@tanstack/react-router";

import { AlertRulePage, AlertRulePageFallback } from "@/features/alerts/pages";
import { SettingsPagePending } from "@/features/settings/components";
import { alertRuleFindOneOptions, integrationFindAllOptions } from "@/libs/api";
import { preloadOrganizationQueries } from "@/libs/organization";

export const Route = createFileRoute("/$organizationSlug/settings/organization/alerts/$ruleId")({
  loader: ({ context, params }) =>
    preloadOrganizationQueries({
      context,
      load: (queryClient) => [
        queryClient.query(alertRuleFindOneOptions({ path: { id: params.ruleId } })),
        queryClient.query(integrationFindAllOptions()),
      ],
    }),
  pendingComponent: SettingsPagePending,
  errorComponent: AlertRulePageFallback,
  component: AlertRulePage,
});
