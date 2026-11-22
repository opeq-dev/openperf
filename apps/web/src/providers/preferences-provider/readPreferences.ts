import { readCookie } from "@/functions/isomorphic";
import { PREFERENCES_COOKIE, preferencesSchema } from "@/libs/preferences";

export const readPreferences = () => {
  try {
    return preferencesSchema.parse(JSON.parse(readCookie(PREFERENCES_COOKIE) ?? "{}"));
  } catch {
    return preferencesSchema.parse({});
  }
};
