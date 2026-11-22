import { useLingui } from "@lingui/react/macro";
import { Empty, Shell } from "@openperf/deft";

import { isNotFound } from "@/libs/api";
import { getAuthErrorMessage } from "@/libs/auth";

interface SettingsPageFallbackProps {
  error: unknown;
  notFoundTitle?: string;
}

export const SettingsPageFallback = ({ error, notFoundTitle }: SettingsPageFallbackProps) => {
  const { t, i18n } = useLingui();

  return (
    <>
      <Shell.Bar />
      <Empty.Root className="flex-1">
        {isNotFound(error) ? (
          <Empty.Title>{notFoundTitle ?? t`Not found in this organization`}</Empty.Title>
        ) : (
          <>
            <Empty.Title>{t`Could not load this page`}</Empty.Title>
            <Empty.Description>{getAuthErrorMessage(error, i18n)}</Empty.Description>
          </>
        )}
      </Empty.Root>
    </>
  );
};
