import { type QueryFieldSchema } from "@/libs/query-expression";
import { TIME_WINDOW_KEYS } from "@/libs/time-window";

export const getQueryKeys = (fields: readonly QueryFieldSchema[]) => [
  ...fields.map((field) => field.name),
  ...TIME_WINDOW_KEYS,
];
