import { Trans, useLingui } from "@lingui/react/macro";

import { PageFallback } from "@/components/page-fallback";

interface ReleasePageFallbackProps {
  error: unknown;
}

export const ReleasePageFallback = ({ error }: ReleasePageFallbackProps) => {
  const { t } = useLingui();

  return (
    <PageFallback
      back={{
        label: <Trans>Releases</Trans>,
        link: { from: "/$organizationSlug", to: "/$organizationSlug/releases" },
      }}
      error={error}
      failedTitle={t`Could not load release`}
      notFound={{
        title: t`Release not found`,
        description: t`It may belong to another organization.`,
      }}
    />
  );
};
