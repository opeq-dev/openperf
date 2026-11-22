import { msg } from "@lingui/core/macro";

import { definePageQuery, SCOPE_FIELDS } from "@/libs/page-query";
import { createTextField } from "@/libs/query-expression";

export const releasesQuery = definePageQuery({
  fields: [
    createTextField({ name: "version", label: msg`Version`, placeholder: msg`Search by version…` }),
    ...SCOPE_FIELDS,
  ],
});
