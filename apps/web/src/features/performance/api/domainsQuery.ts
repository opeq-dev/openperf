import { msg } from "@lingui/core/macro";

import { zDependencySort } from "@/libs/api";
import { definePageQuery, SCOPE_FIELDS, withSorting } from "@/libs/page-query";
import { createTextField } from "@/libs/query-expression";

export const domainsQuery = withSorting(
  definePageQuery({
    fields: [
      createTextField({ name: "domain", label: msg`Domain`, placeholder: msg`Search domains…` }),
      ...SCOPE_FIELDS,
    ],
  }),
  { values: zDependencySort.options, defaultSort: "timeSpent" },
);
