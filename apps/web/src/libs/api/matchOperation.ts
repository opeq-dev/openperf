import type { Query } from "@tanstack/react-query";

import { getOperation } from "./getOperation";

export const matchOperation = (...operations: string[]) => ({
  predicate: (query: Query) => operations.includes(getOperation(query) ?? ""),
});
