interface FormatChartTimeParams {
  hourCycle?: "h12" | "h23";
  locale: string;
  timeZone?: string | undefined;
  value: number;
}

export const formatChartTime = (params: FormatChartTimeParams) =>
  new Intl.DateTimeFormat(params.locale, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hourCycle: params.hourCycle,
    timeZone: params.timeZone,
  }).format(params.value);
