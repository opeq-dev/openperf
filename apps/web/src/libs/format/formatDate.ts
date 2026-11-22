import type { DateInput } from "./types";

export interface FormatDateParams {
  locale: string;
  timeZone?: string;
  value: DateInput;
}

export const formatDate = (params: FormatDateParams) =>
  new Intl.DateTimeFormat(params.locale, {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: params.timeZone,
  }).format(params.value);
