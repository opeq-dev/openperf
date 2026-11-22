import { Trans, useLingui } from "@lingui/react/macro";

import { PageFallback } from "@/components/page-fallback";

interface ErrorPageFallbackProps {
  error: unknown;
}

export const ErrorPageFallback = ({ error }: ErrorPageFallbackProps) => {
  const { t } = useLingui();

  return (
    <PageFallback
      back={{
        label: <Trans>Errors</Trans>,
        link: { from: "/$organizationSlug", to: "/$organizationSlug/errors" },
      }}
      error={error}
      failedTitle={t`Could not load error`}
      notFound={{ title: t`Error group not found`, description: t`It has no occurrences.` }}
    />
  );
};
