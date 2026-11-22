import { formatDateRange } from "../format";

interface GetCustomRangeLabelParams {
  from: Date;
  hourCycle?: "h12" | "h23";
  locale: string;
  now: Date;
  timeZone?: string;
  to: Date;
}

const getClock = (value: Date, timeZone?: string) =>
  new Intl.DateTimeFormat("en", {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone,
  }).format(value);

export const getCustomRangeLabel = (params: GetCustomRangeLabelParams) =>
  formatDateRange({
    from: params.from,
    to: params.to,
    locale: params.locale,
    timeZone: params.timeZone,
    options: {
      month: "short",
      day: "numeric",
      year:
        params.from.getFullYear() === params.now.getFullYear() &&
        params.to.getFullYear() === params.now.getFullYear()
          ? undefined
          : "numeric",
      ...(getClock(params.from, params.timeZone) === "00:00" &&
      getClock(params.to, params.timeZone) === "23:59"
        ? {}
        : { hour: "numeric", minute: "2-digit", hourCycle: params.hourCycle }),
    },
  });
