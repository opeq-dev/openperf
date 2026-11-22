import type { BreadcrumbRecord } from "../../../core";
import { toOtlpAttributes } from "./to-otlp-attributes";
import type { OtlpAnyValue } from "./types";

export const toOtlpBreadcrumbs = (breadcrumbs: BreadcrumbRecord[]): OtlpAnyValue => {
  return {
    arrayValue: {
      values: breadcrumbs.map(({ data, ...fields }) => {
        return {
          kvlistValue: {
            values: [
              ...toOtlpAttributes(fields),
              { key: "data", value: { kvlistValue: { values: toOtlpAttributes(data) } } },
            ],
          },
        };
      }),
    },
  };
};
