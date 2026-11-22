import { useNavigate, useSearch } from "@tanstack/react-router";

import type { SortOrder } from "@/libs/api";

interface SortingChange {
  desc: boolean;
  id: string;
}

interface UsePageSortingParams<TSort extends string> {
  parseSort: (value: unknown) => TSort;
  schema: { parse: (input: unknown) => { order: SortOrder; sort: TSort } };
}

export const usePageSorting = <TSort extends string>(query: UsePageSortingParams<TSort>) => {
  const { sort, order } = query.schema.parse(useSearch({ strict: false }));
  const navigate = useNavigate();

  const onChange = (next: SortingChange[]) => {
    const patch: Record<string, string> = {
      sort: query.parseSort(next[0]?.id),
      order: next[0]?.desc === false ? "asc" : "desc",
    };

    void navigate({ to: ".", search: (prev) => ({ ...prev, ...patch }), replace: true });
  };

  return {
    sort,
    order,
    state: [{ id: sort, desc: order === "desc" }],
    onChange,
    toggle: (id: TSort) => onChange([{ id, desc: id === sort ? order === "asc" : true }]),
  };
};
