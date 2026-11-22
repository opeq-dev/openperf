import { keepPreviousData } from "@tanstack/react-query";
import { sum } from "radashi";

const nextOffset = (total: number, pages: readonly { data: unknown[] }[]) => {
  const loaded = sum(pages, (page) => page.data.length);
  return loaded < total ? loaded : undefined;
};

export const offsetPaging = {
  initialPageParam: 0,
  getNextPageParam: (lastPage: { total: number }, pages: readonly { data: unknown[] }[]) =>
    nextOffset(lastPage.total, pages),
  placeholderData: keepPreviousData,
};
