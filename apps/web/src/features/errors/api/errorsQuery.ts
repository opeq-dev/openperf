import { msg } from "@lingui/core/macro";

import { severityLabels } from "@/components/severity";
import { zErrorGroupStatus, zErrorHandledFilter, zErrorLevel, zErrorSort } from "@/libs/api";
import { definePageQuery, SCOPE_FIELDS, withSorting } from "@/libs/page-query";
import { createEnumField, createTextField } from "@/libs/query-expression";
import { errorStatusLabels, handledLabels } from "@/libs/vocabulary";

export const errorsQuery = withSorting(
  definePageQuery({
    fields: [
      createTextField({
        name: "message",
        label: msg`Message`,
        placeholder: msg`Search by type or message…`,
      }),
      ...SCOPE_FIELDS,
      {
        kind: "multi",
        name: "release",
        label: msg`Release`,
        custom: true,
        emptyMessage: msg`No releases yet`,
      },
      createEnumField({
        name: "status",
        label: msg`Status`,
        options: zErrorGroupStatus.options,
        labels: errorStatusLabels,
        defaultValues: ["unresolved", "regressed"],
      }),
      createEnumField({
        name: "level",
        label: msg`Level`,
        options: zErrorLevel.options,
        labels: severityLabels,
      }),
      createEnumField({
        name: "handled",
        label: msg`Handled`,
        options: zErrorHandledFilter.options,
        labels: handledLabels,
      }),
    ],
  }),
  { values: zErrorSort.exclude(["firstSeen"]).options, defaultSort: "events" },
);
