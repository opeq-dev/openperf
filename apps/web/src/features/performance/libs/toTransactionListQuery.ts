import type { PerformanceTransactionsData } from "@/libs/api";

import { LIST_PAGE_SIZE, PAGE_LOAD_OP, type PerformanceSectionId } from "../constants";

type TransactionListQuery = PerformanceTransactionsData["query"];

const sectionFilters = {
  backend: { platform: ["server"] },
  frontend: { platform: ["browser"], op: [PAGE_LOAD_OP] },
} satisfies Record<PerformanceSectionId, Partial<TransactionListQuery>>;

export const toTransactionListQuery = (
  section: PerformanceSectionId,
  params: TransactionListQuery,
): TransactionListQuery => ({ ...params, ...sectionFilters[section], limit: LIST_PAGE_SIZE });
