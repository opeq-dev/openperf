import type { QueryFieldSchema, QueryFieldSources, QueryFieldValues } from "./fields";

export interface QueryBuilderState {
  dirty: boolean;
  fields: readonly QueryFieldSchema[];
  filters: QueryFieldValues;
  reset: () => void;
  setFilters: (values: QueryFieldValues) => void;
  sources?: QueryFieldSources | undefined;
}
