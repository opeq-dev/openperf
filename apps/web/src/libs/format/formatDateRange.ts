import type { DateInput } from "./types";

export interface FormatDateRangeParams {
  from: DateInput;
  locale: string;
  options: Intl.DateTimeFormatOptions;
  timeZone?: string;
  to: DateInput;
}

export const formatDateRange = (params: FormatDateRangeParams) =>
  new Intl.DateTimeFormat(params.locale, {
    ...params.options,
    timeZone: params.timeZone,
  }).formatRange(params.from, params.to);
