import type { Cache } from "../../../platform/cache";
import { getProjectKeyCacheKey } from "./get-project-key-cache-key";
import { projectKeyResolution, type ProjectKeyResolution } from "./project-key-resolution";

interface CreateProjectKeyResolverParams {
  cache: Pick<Cache, "remember">;
  lookup: (dsn: string) => Promise<null | ProjectKeyResolution>;
  missingTtlMs: number;
  ttlMs: number;
}

export const createProjectKeyResolver = (params: CreateProjectKeyResolverParams) => {
  return async (dsn: string): Promise<null | ProjectKeyResolution> => {
    return dsn
      ? params.cache.remember({
          key: getProjectKeyCacheKey(dsn),
          schema: projectKeyResolution.nullable(),
          ttlMs: params.ttlMs,
          missingTtlMs: params.missingTtlMs,
          load: () => params.lookup(dsn),
        })
      : null;
  };
};
