import { type ReactNode, useEffect, useState } from "react";
import { useIsClient } from "usehooks-ts";

import { writeCookie } from "@/libs/cookie";
import {
  type Preferences,
  PREFERENCES_COOKIE,
  TIME_ZONE_COOKIE,
  toDateTimeOptions,
} from "@/libs/preferences";

import { PreferencesContext } from "./PreferencesContext";
import { readPreferences } from "./readPreferences";
import { readTimeZone } from "./readTimeZone";

interface PreferencesProviderProps {
  children: ReactNode;
}

export const PreferencesProvider = ({ children }: PreferencesProviderProps) => {
  const [preferences, setPreferences] = useState(readPreferences);
  const [cookieTimeZone] = useState(readTimeZone);
  const isClient = useIsClient();

  useEffect(() => {
    writeCookie(TIME_ZONE_COOKIE, new Intl.DateTimeFormat().resolvedOptions().timeZone);
  }, []);

  const updatePreferences = (patch: Partial<Preferences>) => {
    const next = { ...preferences, ...patch };
    writeCookie(PREFERENCES_COOKIE, JSON.stringify(next));
    setPreferences(next);
  };

  return (
    <PreferencesContext
      value={{
        dateTime: toDateTimeOptions({
          preferences,
          localTimeZone: isClient
            ? new Intl.DateTimeFormat().resolvedOptions().timeZone
            : cookieTimeZone,
        }),
        preferences,
        updatePreferences,
      }}
    >
      {children}
    </PreferencesContext>
  );
};
