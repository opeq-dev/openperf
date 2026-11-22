import { msg } from "@lingui/core/macro";

import { zTransactionSort } from "@/libs/api";
import { definePageQuery, SCOPE_FIELDS, withSorting } from "@/libs/page-query";
import { createTextField } from "@/libs/query-expression";

const TRANSACTION_QUERY_FIELDS = [
  createTextField({
    name: "transaction",
    label: msg`Transaction`,
    placeholder: msg`Search transactions…`,
  }),
  ...SCOPE_FIELDS,
] as const;

const TRANSACTION_SORTING = {
  values: zTransactionSort.options,
  defaultSort: "count",
} as const;

export const transactionsQuery = withSorting(
  definePageQuery({ fields: TRANSACTION_QUERY_FIELDS }),
  TRANSACTION_SORTING,
);
