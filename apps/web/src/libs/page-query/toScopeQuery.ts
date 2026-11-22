import type { EnvironmentListData } from "@/libs/api";

type ScopeQuery = NonNullable<EnvironmentListData["query"]>;

export const toScopeQuery = ({ from, to, projectIds }: ScopeQuery): ScopeQuery => ({
  from,
  to,
  projectIds,
});
