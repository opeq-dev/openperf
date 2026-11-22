import type { Preferences } from "@/libs/preferences";

interface PreferencesAccentSwatchProps {
  accent: Preferences["accent"];
}

export const PreferencesAccentSwatch = ({ accent }: PreferencesAccentSwatchProps) => (
  <span
    className="size-4 shrink-0 rounded-full bg-accent"
    data-accent={accent}
    data-palette="minimal"
  />
);
