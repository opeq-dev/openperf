import { useLingui } from "@lingui/react/macro";
import { getRouteApi } from "@tanstack/react-router";

import { performanceSections } from "../constants";
import { DetailFallback } from "../widgets";

const route = getRouteApi("/$organizationSlug/_app/performance/backend/query");

interface QueryPageFallbackProps {
  error: unknown;
}

export const QueryPageFallback = ({ error }: QueryPageFallbackProps) => {
  const { t } = useLingui();
  const { description } = route.useSearch();

  return (
    <DetailFallback
      error={error}
      failedTitle={t`Could not load query`}
      list={performanceSections.backend.lists.queries}
      missing={!description}
      notFound={{
        title: t`Query not found`,
        description: t`Nothing ran this query in the selected range.`,
      }}
    />
  );
};
