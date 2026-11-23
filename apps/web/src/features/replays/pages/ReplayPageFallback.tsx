import { Trans, useLingui } from "@lingui/react/macro";

import { PageFallback } from "@/components/page-fallback";

interface ReplayPageFallbackProps {
  error: unknown;
}

export const ReplayPageFallback = ({ error }: ReplayPageFallbackProps) => {
  const { t } = useLingui();

  return (
    <PageFallback
      back={{
        label: <Trans>Replays</Trans>,
        link: { from: "/$organizationSlug", to: "/$organizationSlug/replays" },
      }}
      error={error}
      failedTitle={t`Could not load replay`}
      notFound={{
        title: t`Replay not found`,
        description: t`Replays are kept for 30 days.`,
      }}
    />
  );
};
