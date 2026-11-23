import { msg } from "@lingui/core/macro";

import { severityLabels } from "@/components/severity";
import { zSeverity } from "@/libs/api";
import { definePageQuery, SCOPE_FIELDS } from "@/libs/page-query";
import { createEnumField, createTextField } from "@/libs/query-expression";

export const logsQuery = definePageQuery({
  fields: [
    createTextField({ name: "message", label: msg`Message`, placeholder: msg`Search messages…` }),
    ...SCOPE_FIELDS,
    createEnumField({
      name: "severity",
      label: msg`Level`,
      options: zSeverity.options,
      labels: severityLabels,
    }),
    createTextField({ name: "traceId", label: msg`Trace ID`, placeholder: msg`Trace ID…` }),
    createTextField({ name: "sessionId", label: msg`Session ID`, placeholder: msg`Session ID…` }),
  ],
});
