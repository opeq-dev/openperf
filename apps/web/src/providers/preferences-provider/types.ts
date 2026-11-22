import type { DateTimeOptions, Preferences } from "@/libs/preferences";

export interface PreferencesValue {
  dateTime: DateTimeOptions;
  preferences: Preferences;
  updatePreferences: (patch: Partial<Preferences>) => void;
}
