import { msg } from "@lingui/core/macro";

import { zPlatform } from "@/libs/api";
import { definePageQuery, SCOPE_FIELDS } from "@/libs/page-query";
import { createEnumField, createTextField } from "@/libs/query-expression";
import { platformLabels } from "@/libs/vocabulary";

export const tracesQuery = definePageQuery({
  fields: [
    createTextField({
      name: "name",
      label: msg`Name`,
      placeholder: msg`Search by transaction or root span…`,
    }),
    ...SCOPE_FIELDS,
    createEnumField({
      name: "platform",
      label: msg`Platform`,
      options: zPlatform.options,
      labels: platformLabels,
    }),
  ],
});
