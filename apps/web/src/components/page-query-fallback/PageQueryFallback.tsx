import { useLingui } from "@lingui/react/macro";
import { Empty, Shell } from "@openperf/deft";

import { getErrorMessage } from "@/libs/api";

interface PageQueryFallbackProps {
  error: unknown;
}

export const PageQueryFallback = ({ error }: PageQueryFallbackProps) => {
  const { t, i18n } = useLingui();

  return (
    <>
      <Shell.Bar />
      <Empty.Root className="flex-1">
        <Empty.Title>{t`Could not load this page`}</Empty.Title>
        <Empty.Description>{getErrorMessage(error, i18n)}</Empty.Description>
      </Empty.Root>
    </>
  );
};
