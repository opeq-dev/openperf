import type { DateInput } from "./types";

export interface FormatTimeZoneOffsetParams {
  locale: string;
  timeZone?: string;
  value: DateInput;
}

export const formatTimeZoneOffset = (params: FormatTimeZoneOffsetParams) =>
  new Intl.DateTimeFormat(params.locale, {
    timeZoneName: "shortOffset",
    timeZone: params.timeZone,
  })
    .formatToParts(params.value)
    .find((part) => part.type === "timeZoneName")?.value ?? "";
