import { readCookie } from "@/functions/isomorphic";
import { TIME_ZONE_COOKIE } from "@/libs/preferences";

export const readTimeZone = () => {
  const timeZone = readCookie(TIME_ZONE_COOKIE);

  try {
    return timeZone
      ? new Intl.DateTimeFormat("en", { timeZone }).resolvedOptions().timeZone
      : undefined;
  } catch {
    return undefined;
  }
};
