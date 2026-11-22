import { z } from "zod";

import { zSortOrder } from "@/libs/api";

import { withSearchParams } from "./withSearchParams";

interface SortableQuery<TShape extends z.ZodRawShape> {
  keys: readonly string[];
  schema: z.ZodObject<TShape>;
}

interface WithSortingParams<TSort extends string> {
  defaultSort: NoInfer<TSort>;
  values: readonly TSort[];
}

export const withSorting = <
  TShape extends z.ZodRawShape,
  TQuery extends SortableQuery<TShape>,
  const TSort extends string,
>(
  query: SortableQuery<TShape> & TQuery,
  { values, defaultSort }: WithSortingParams<TSort>,
) => {
  const parseSort = (value: unknown): TSort => values.find((item) => item === value) ?? defaultSort;

  return {
    ...withSearchParams(query, {
      sort: z.unknown().optional().transform(parseSort),
      order: zSortOrder.default("desc").catch("desc"),
    }),
    parseSort,
  };
};
