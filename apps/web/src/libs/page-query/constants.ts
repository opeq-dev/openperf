import { msg } from "@lingui/core/macro";

import { type QueryMultiField } from "@/libs/query-expression";
import { TIME_WINDOW_KEYS, type TimeRange } from "@/libs/time-window";

export const SCOPE_FIELDS: readonly [
  QueryMultiField<"projectIds">,
  QueryMultiField<"environment">,
] = [
  {
    kind: "multi",
    name: "projectIds",
    label: msg`Project`,
    select: true,
    emptyMessage: msg`No projects yet`,
    unknownLabel: msg`Unknown project`,
  },
  {
    kind: "multi",
    name: "environment",
    label: msg`Environment`,
    emptyMessage: msg`No environments`,
    custom: true,
  },
];

export const RETAINED_SEARCH_KEYS = [
  ...SCOPE_FIELDS.map((field) => field.name),
  ...TIME_WINDOW_KEYS,
];

export const ENTITY_RETAINED_SEARCH_KEYS = [...RETAINED_SEARCH_KEYS, "window" as const];

export const DEFAULT_TIME_RANGE: TimeRange = "7d";

export const WINDOW_SEPARATOR = "..";
