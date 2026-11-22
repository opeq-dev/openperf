import { useLingui } from "@lingui/react/macro";
import { useSuspenseQuery } from "@tanstack/react-query";

import { formatNumber } from "@/libs/format";

import { environmentsQueryOptions } from "../api";
import { SettingsPage } from "../components";
import { EnvironmentsSection } from "../widgets";

export const SettingsEnvironmentsPage = () => {
  const { i18n, t } = useLingui();
  const environments = useSuspenseQuery(environmentsQueryOptions());
  const shown = formatNumber(environments.data.environments.length, i18n);
  const total = formatNumber(
    environments.data.environments.length + environments.data.hidden.length,
    i18n,
  );

  return (
    <SettingsPage
      count={t`${shown} of ${total} shown`}
      description={t`Environments shown in the Env filter.`}
      title={t`Environments`}
    >
      <EnvironmentsSection />
    </SettingsPage>
  );
};
