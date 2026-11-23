import type { DateInput } from "./types";

export interface FormatMediumDateTimeParams {
  hourCycle?: "h12" | "h23";
  locale: string;
  seconds?: boolean;
  timeZone?: string;
  value: DateInput;
}

export const formatMediumDateTime = (params: FormatMediumDateTimeParams) =>
  [
    new Intl.DateTimeFormat(params.locale, {
      month: "short",
      day: "numeric",
      timeZone: params.timeZone,
    }).format(params.value),
    new Intl.DateTimeFormat(params.locale, {
      hour: "2-digit",
      minute: "2-digit",
      ...(params.seconds === false ? {} : { second: "2-digit" }),
      hourCycle: params.hourCycle ?? "h23",
      timeZone: params.timeZone,
    }).format(params.value),
  ].join(", ");
