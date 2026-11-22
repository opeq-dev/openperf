interface FormatAxisTimeParams {
  hourCycle?: "h12" | "h23";
  locale: string;
  spanMs: number;
  timeZone?: string | undefined;
  value: number;
}

const DAY_MS = 86_400_000;

const WEEK_MS = 8 * DAY_MS;

const getOptions = (params: FormatAxisTimeParams): Intl.DateTimeFormatOptions => {
  if (params.spanMs <= DAY_MS) {
    return { hour: "2-digit", minute: "2-digit", hourCycle: params.hourCycle ?? "h23" };
  }

  return params.spanMs <= WEEK_MS ? { weekday: "short" } : { month: "short", day: "numeric" };
};

export const formatAxisTime = (params: FormatAxisTimeParams) =>
  new Intl.DateTimeFormat(params.locale, {
    ...getOptions(params),
    timeZone: params.timeZone,
  }).format(params.value);
