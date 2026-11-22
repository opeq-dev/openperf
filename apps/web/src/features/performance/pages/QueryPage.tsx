import { getRouteApi } from "@tanstack/react-router";

import { useRetainOnNotFound } from "@/hooks";
import { performanceQueryOptions } from "@/libs/api";
import { periodLabels } from "@/libs/time-window";

import { performanceSections } from "../constants";
import { useDetailTime } from "../hooks";
import { toQueryDetailQuery } from "../libs";
import {
  DependencyCallers,
  DependencySamples,
  DependencySummary,
  DetailLayout,
  QuerySidebar,
  QueryStatement,
} from "../widgets";

const route = getRouteApi("/$organizationSlug/_app/performance/backend/query");

export const QueryPage = () => {
  const search = route.useSearch();
  const time = useDetailTime(search);
  const { data: detail, missing } = useRetainOnNotFound({
    entity: [search.projectIds, search.environment, search.description, search.dbSystem],
    options: performanceQueryOptions({
      query: toQueryDetailQuery({ ...search, from: time.from, to: time.to }),
    }),
  });

  if (!detail) {
    return null;
  }

  return (
    <DetailLayout
      aside={<QuerySidebar detail={detail} />}
      key={detail.description}
      list={performanceSections.backend.lists.queries}
      missing={missing}
      time={time}
      title={detail.description}
    >
      <DependencySummary
        labels={periodLabels[time.custom ? "custom" : time.range]}
        metrics={detail.metrics}
      />
      <QueryStatement statement={detail.exampleText || detail.description} />
      <DependencyCallers callers={detail.callers} />
      <DependencySamples samples={detail.samples} />
    </DetailLayout>
  );
};
