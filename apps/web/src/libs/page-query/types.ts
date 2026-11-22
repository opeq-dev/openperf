import { type QueryBuilderState, type QueryFieldSchema } from "@/libs/query-expression";
import {
  type TimeWindow,
  type TimeWindowControls,
  type TimeWindowSearch,
} from "@/libs/time-window";

export interface EntityTimeSearch extends TimeWindowSearch {
  window?: string | undefined;
}

export interface PageQuery<TSearch extends PageSearch> {
  fields: readonly QueryFieldSchema<NoInfer<keyof TSearch & string>>[];
  keys: readonly string[];
  schema: { parse: (input: unknown) => TSearch };
}

export interface PageQueryBuilder extends QueryBuilderState {
  snapshot: Record<string, string | string[]>;
  time: TimeWindow & TimeWindowControls;
}

export interface PageSearch extends Record<string, unknown>, TimeWindowSearch {
  projectIds?: string[] | undefined;
}
