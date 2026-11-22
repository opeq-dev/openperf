import { WEEK_STARTS_ON } from "./constants";
import type { Preferences } from "./preferencesSchema";
import type { DateTimeOptions } from "./types";

interface ToDateTimeOptionsParams {
  localTimeZone?: string;
  preferences: Preferences;
}

export const toDateTimeOptions = (params: ToDateTimeOptionsParams): DateTimeOptions => ({
  hourCycle: params.preferences.use24Hour ? "h23" : "h12",
  timeZone: params.preferences.timeZone === "utc" ? "UTC" : params.localTimeZone,
  weekStartsOn: WEEK_STARTS_ON[params.preferences.firstDay],
});
