interface FormatClockTimeParams {
  date?: boolean;
  hourCycle?: "h12" | "h23";
  locale: string;
  timeZone?: string | undefined;
  value: number | string;
}

export const formatClockTime = (params: FormatClockTimeParams) =>
  new Intl.DateTimeFormat(params.locale, {
    ...(params.date ? { month: "short", day: "numeric" } : {}),
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    fractionalSecondDigits: 3,
    hourCycle: params.hourCycle ?? "h23",
    timeZone: params.timeZone,
  }).format(new Date(params.value));
