import type { Platform } from "@openperf/shared";

import type { transactionSorts } from "./constants";

export interface TransactionDetailFilter {
  environment?: readonly string[] | undefined;
  name: string;
  op?: string | undefined;
  platform: Platform;
}

export interface TransactionListFilter {
  environment?: readonly string[] | undefined;
  limit: number;
  offset: number;
  op?: readonly string[] | undefined;
  order: "asc" | "desc";
  platform?: readonly Platform[] | undefined;
  sort: TransactionSort;
  transaction?: string | undefined;
}

export type TransactionSort = (typeof transactionSorts)[number];
