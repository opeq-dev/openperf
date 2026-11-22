import { getRouteApi } from "@tanstack/react-router";

import { useRetainOnNotFound } from "@/hooks";
import { performanceDomainOptions } from "@/libs/api";
import { periodLabels } from "@/libs/time-window";

import { performanceSections } from "../constants";
import { useDetailTime } from "../hooks";
import { toDomainDetailQuery } from "../libs";
import {
  DependencyCallers,
  DependencySamples,
  DependencySummary,
  DetailLayout,
  DomainEndpoints,
  DomainSidebar,
} from "../widgets";

const route = getRouteApi("/$organizationSlug/_app/performance/backend/domain");

export const DomainPage = () => {
  const search = route.useSearch();
  const time = useDetailTime(search);
  const { data: detail, missing } = useRetainOnNotFound({
    entity: [search.projectIds, search.environment, search.address],
    options: performanceDomainOptions({
      query: toDomainDetailQuery({ ...search, from: time.from, to: time.to }),
    }),
  });

  if (!detail) {
    return null;
  }

  return (
    <DetailLayout
      aside={<DomainSidebar summary={detail.summary} />}
      key={detail.summary.serverAddress}
      list={performanceSections.backend.lists.outbound}
      missing={missing}
      time={time}
      title={detail.summary.serverAddress}
    >
      <DependencySummary
        labels={periodLabels[time.custom ? "custom" : time.range]}
        metrics={detail.metrics}
      />
      <DomainEndpoints endpoints={detail.endpoints} />
      <DependencyCallers callers={detail.callers} />
      <DependencySamples samples={detail.samples} />
    </DetailLayout>
  );
};
