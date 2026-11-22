import type { DateInput } from "./types";

export interface FormatDateTimeParams {
  fractionalSecondDigits?: 1 | 2 | 3;
  hourCycle?: "h12" | "h23";
  locale: string;
  timeZone?: string;
  value: DateInput;
}

export const formatDateTime = (params: FormatDateTimeParams) => {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat(params.locale, {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: params.hourCycle ?? "h23",
      calendar: "gregory",
      numberingSystem: "latn",
      fractionalSecondDigits: params.fractionalSecondDigits,
      timeZone: params.timeZone,
    })
      .formatToParts(params.value)
      .map((part) => [part.type, part.value]),
  );

  const date = [parts.year, parts.month, parts.day].join("-");
  const time = [parts.hour, parts.minute, parts.second].join(":");
  const clock = parts.fractionalSecond ? `${time}.${parts.fractionalSecond}` : time;

  return parts.dayPeriod ? `${date} ${clock} ${parts.dayPeriod}` : `${date} ${clock}`;
};
