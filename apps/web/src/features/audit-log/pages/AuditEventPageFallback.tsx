import { useLingui } from "@lingui/react/macro";

import { SettingsPageFallback } from "@/features/settings/components";

interface AuditEventPageFallbackProps {
  error: unknown;
}

export const AuditEventPageFallback = ({ error }: AuditEventPageFallbackProps) => {
  const { t } = useLingui();

  return (
    <SettingsPageFallback
      error={error}
      notFoundTitle={t`Audit event not found in this organization`}
    />
  );
};
