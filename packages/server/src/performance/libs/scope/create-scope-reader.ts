import { type EffectiveWindow, type ReadCache, readNoRows } from "../../../platform/clickhouse";

interface CreateScopeReaderParams {
  cache: ReadCache;
  projectIds: string[];
  window: EffectiveWindow;
}

export const createScopeReader = ({ cache, projectIds, window }: CreateScopeReaderParams) => {
  return projectIds.length === 0 ? readNoRows : cache.createReader({ projectIds, window });
};
