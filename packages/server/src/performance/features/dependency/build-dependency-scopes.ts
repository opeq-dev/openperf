import { buildDependencyScope, type BuildDependencyScopeParams } from "./build-dependency-scope";

export const buildDependencyScopes = (params: BuildDependencyScopeParams) => ({
  all: buildDependencyScope({
    projectIds: params.projectIds,
    category: params.category,
    environment: params.environment,
  }),
  where: buildDependencyScope(params),
});
