import type { DateInput } from "./types";

export interface FormatTimeZoneNameParams {
  locale: string;
  timeZone?: string;
  value: DateInput;
}

export const formatTimeZoneName = (params: FormatTimeZoneNameParams) => {
  const formatter = new Intl.DateTimeFormat(params.locale, {
    timeZoneName: "long",
    timeZone: params.timeZone,
  });

  return (
    formatter.formatToParts(params.value).find((part) => part.type === "timeZoneName")?.value ??
    formatter.resolvedOptions().timeZone.replaceAll("_", " ")
  );
};
