export const cursorPaging = {
  initialPageParam: "",
  getNextPageParam: (page: { nextCursor: null | string }) => page.nextCursor ?? undefined,
};
