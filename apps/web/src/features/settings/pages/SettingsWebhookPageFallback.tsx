import { useLingui } from "@lingui/react/macro";

import { SettingsPageFallback } from "../components";

interface SettingsWebhookPageFallbackProps {
  error: unknown;
}

export const SettingsWebhookPageFallback = ({ error }: SettingsWebhookPageFallbackProps) => {
  const { t } = useLingui();

  return (
    <SettingsPageFallback error={error} notFoundTitle={t`Webhook not found in this organization`} />
  );
};
