import { useLingui } from "@lingui/react/macro";
import { getRouteApi } from "@tanstack/react-router";

import { performanceSections } from "../constants";
import { DetailFallback } from "../widgets";

const route = getRouteApi("/$organizationSlug/_app/performance/backend/domain");

interface DomainPageFallbackProps {
  error: unknown;
}

export const DomainPageFallback = ({ error }: DomainPageFallbackProps) => {
  const { t } = useLingui();
  const { address } = route.useSearch();

  return (
    <DetailFallback
      error={error}
      failedTitle={t`Could not load domain`}
      list={performanceSections.backend.lists.outbound}
      missing={!address}
      notFound={{
        title: t`Domain not found`,
        description: t`Nothing called this domain in the selected range.`,
      }}
    />
  );
};
