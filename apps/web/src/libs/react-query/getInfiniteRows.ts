interface InfiniteRowsQuery<TRow> {
  data: { pages: readonly { data: TRow[]; total?: number }[] } | undefined;
  fetchNextPage: () => Promise<unknown>;
  hasNextPage: boolean;
  isFetching: boolean;
}

export const getInfiniteRows = <TRow>(query: InfiniteRowsQuery<TRow>) => ({
  rows: query.data?.pages.flatMap((page) => page.data) ?? [],
  total: query.data?.pages[0]?.total ?? 0,
  loadMore: () => {
    if (query.hasNextPage && !query.isFetching) {
      void query.fetchNextPage();
    }
  },
});
