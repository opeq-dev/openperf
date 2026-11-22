import type { Cache } from "../../../platform/cache";
import { getProjectKeyCacheKey } from "./get-project-key-cache-key";

export const invalidateProjectKey = (cache: Pick<Cache, "delete">, dsn: string) =>
  cache.delete(getProjectKeyCacheKey(dsn));
