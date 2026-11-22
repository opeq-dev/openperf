import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { type EnvironmentListData, environmentListOptions } from "@/libs/api";
import { type QueryFieldSources } from "@/libs/query-expression";
import { useOrganization } from "@/providers/organization-provider";

import { toScopeQuery } from "./toScopeQuery";

export const usePageScope = (params: NonNullable<EnvironmentListData["query"]>) => {
  const current = useOrganization();

  const environments = useQuery({
    ...environmentListOptions({ query: toScopeQuery(params) }),
    placeholderData: keepPreviousData,
  });

  return {
    organization: current.organization,
    projects: current.projects,
    sources: {
      projectIds: {
        options: current.projects.map((project) => ({ value: project.id, label: project.name })),
      },
      environment: {
        options: (environments.data?.environments ?? [])
          .toSorted()
          .map((value) => ({ value, label: value })),
        loading: environments.isPending,
      },
    } satisfies QueryFieldSources,
  };
};
