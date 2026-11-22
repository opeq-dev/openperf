import { countWindowMinutes, type QueryWindow, type ReadCache } from "../../../platform/clickhouse";
import { createScopeReader } from "./create-scope-reader";

interface BuildListScopeParams {
  cache: ReadCache;
  projectIds: string[];
  query: QueryWindow;
}

export const buildListScope = ({ cache, projectIds, query }: BuildListScopeParams) => {
  const window = cache.resolveWindow({ from: query.from, to: query.to, mode: "list" });

  return {
    projectIds,
    read: createScopeReader({ cache, projectIds, window }),
    windowMinutes: countWindowMinutes(window),
  };
};
