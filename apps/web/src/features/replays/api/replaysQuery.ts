import { msg } from "@lingui/core/macro";

import { definePageQuery, SCOPE_FIELDS } from "@/libs/page-query";
import { createEnumField, createTextField } from "@/libs/query-expression";

export const replaysQuery = definePageQuery({
  fields: [
    createTextField({
      name: "search",
      label: msg`Search`,
      placeholder: msg`Search by user, page or release…`,
    }),
    ...SCOPE_FIELDS,
    createEnumField({
      name: "outcome",
      label: msg`Errors`,
      options: ["errors", "clean"],
      labels: { clean: msg`Without errors`, errors: msg`With errors` },
    }),
  ],
});
