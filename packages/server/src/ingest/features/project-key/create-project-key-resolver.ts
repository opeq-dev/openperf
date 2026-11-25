import type { Cache } from "../../../platform/cache";
import { getProjectKeyCacheKey } from "./get-project-key-cache-key";
import { projectKeyResolution, type ProjectKeyResolution } from "./project-key-resolution";

interface CreateProjectKeyResolverParams {
  cache: Pick<Cache, "remember">;
  lookup: (dsn: string) => Promise<null | ProjectKeyResolution>;
  missingTtlMs: number;
  ttlMs: number;
}

const VALID_KEY_PATTERN = /^[a-zA-Z0-9_-]{4,64}$/u;

export const createProjectKeyResolver = (params: CreateProjectKeyResolverParams) => {
  return async (dsn: string): Promise<null | ProjectKeyResolution> => {
    return VALID_KEY_PATTERN.test(dsn)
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
