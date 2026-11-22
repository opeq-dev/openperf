import { msg } from "@lingui/core/macro";

import { zDependencySort } from "@/libs/api";
import { definePageQuery, SCOPE_FIELDS, withSorting } from "@/libs/page-query";
import { createTextField } from "@/libs/query-expression";

export const queriesQuery = withSorting(
  definePageQuery({
    fields: [
      createTextField({
        name: "statement",
        label: msg`Statement`,
        placeholder: msg`Search queries…`,
      }),
      ...SCOPE_FIELDS,
    ],
  }),
  { values: zDependencySort.options, defaultSort: "timeSpent" },
);
