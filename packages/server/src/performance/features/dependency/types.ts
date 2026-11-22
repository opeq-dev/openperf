import type { Platform } from "@openperf/shared";

import type { DependencySort } from "./constants";

export interface DependencyListFilter {
  environment?: readonly string[] | undefined;
  limit: number;
  offset: number;
  order: "asc" | "desc";
  sort: DependencySort;
  transaction?: string | undefined;
  transactionOp?: string | undefined;
  transactionPlatform?: Platform | undefined;
}

export interface DomainDetailFilter {
  address: string;
  environment?: readonly string[] | undefined;
}

export interface DomainListFilter extends DependencyListFilter {
  domain?: string | undefined;
}

export interface QueryDetailFilter {
  dbSystem: string;
  description: string;
  environment?: readonly string[] | undefined;
}

export interface QueryListFilter extends DependencyListFilter {
  statement?: string | undefined;
}

export interface TransactionScope {
  name: string;
  op: string | undefined;
  platform: string | undefined;
}
