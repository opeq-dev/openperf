import { useLingui } from "@lingui/react/macro";

import { SettingsPageFallback } from "@/features/settings/components";

interface AlertRulePageFallbackProps {
  error: unknown;
}

export const AlertRulePageFallback = ({ error }: AlertRulePageFallbackProps) => {
  const { t } = useLingui();

  return (
    <SettingsPageFallback error={error} notFoundTitle={t`Alert not found in this organization`} />
  );
};
