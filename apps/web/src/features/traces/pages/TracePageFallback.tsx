import { Trans, useLingui } from "@lingui/react/macro";

import { PageFallback } from "@/components/page-fallback";

interface TracePageFallbackProps {
  error: unknown;
}

export const TracePageFallback = ({ error }: TracePageFallbackProps) => {
  const { t } = useLingui();

  return (
    <PageFallback
      back={{
        label: <Trans>Traces</Trans>,
        link: { from: "/$organizationSlug", to: "/$organizationSlug/traces" },
      }}
      error={error}
      failedTitle={t`Could not load trace`}
      notFound={{
        title: t`Trace not found`,
        description: t`Its spans may have aged out of the retention window.`,
      }}
    />
  );
};
