import type { MessageDescriptor } from "@lingui/core";
import { msg } from "@lingui/core/macro";
import { useLingui } from "@lingui/react/macro";
import { accentIds, List, Section, Select, Switch } from "@openperf/deft";
import { IconDeviceDesktop, IconMoon, IconSun } from "@tabler/icons-react";

import type { Preferences, Theme } from "@/libs/preferences";
import { usePreferences } from "@/providers/preferences-provider";

import { PreferencesAccentSwatch } from "./PreferencesAccentSwatch";

const accentLabels: Record<Preferences["accent"], MessageDescriptor> = {
  neutral: msg`Neutral`,
  cobalt: msg`Cobalt`,
  orange: msg`Orange`,
  amber: msg`Amber`,
  green: msg`Green`,
  teal: msg`Teal`,
  violet: msg`Violet`,
  pink: msg`Pink`,
};

export const PreferencesAppearanceSection = () => {
  const { i18n, t } = useLingui();
  const { preferences, updatePreferences } = usePreferences();
  const themes = [
    { value: "system", label: t`System`, icon: IconDeviceDesktop },
    { value: "light", label: t`Light`, icon: IconSun },
    { value: "dark", label: t`Dark`, icon: IconMoon },
  ] as const;
  const currentTheme = themes.find((theme) => theme.value === preferences.theme) ?? themes[0];
  const accents = (
    ["cobalt", "neutral", ...accentIds.filter((id) => id !== "cobalt")] as const
  ).map((value) => ({ value, label: i18n._(accentLabels[value]) }));

  return (
    <Section.Root>
      <Section.Header>
        <Section.Title>{t`Appearance`}</Section.Title>
      </Section.Header>
      <List.Root>
        <List.Field htmlFor="preferences-theme" label={t`Theme`}>
          <Select.Root
            items={themes}
            onValueChange={(theme: null | Theme) => theme && updatePreferences({ theme })}
            value={preferences.theme}
          >
            <Select.Trigger
              className="w-full justify-between"
              id="preferences-theme"
              media={<currentTheme.icon />}
              variant="field"
            />
            <Select.Content>
              {themes.map((item) => (
                <Select.Item icon={item.icon} key={item.value} value={item.value}>
                  {item.label}
                </Select.Item>
              ))}
            </Select.Content>
          </Select.Root>
        </List.Field>
        <List.Field htmlFor="preferences-accent" label={t`Accent color`}>
          <Select.Root
            items={accents}
            onValueChange={(accent: null | Preferences["accent"]) =>
              accent && updatePreferences({ accent })
            }
            value={preferences.accent}
          >
            <Select.Trigger
              className="w-full justify-between"
              id="preferences-accent"
              media={<PreferencesAccentSwatch accent={preferences.accent} />}
              variant="field"
            />
            <Select.Content>
              {accents.map((item) => (
                <Select.Item
                  key={item.value}
                  media={<PreferencesAccentSwatch accent={item.value} />}
                  value={item.value}
                >
                  {item.label}
                </Select.Item>
              ))}
            </Select.Content>
          </Select.Root>
        </List.Field>
        <List.Field htmlFor="preferences-motion" label={t`Reduce motion`}>
          <Switch.Root
            checked={preferences.reduceMotion}
            id="preferences-motion"
            onCheckedChange={(reduceMotion) => updatePreferences({ reduceMotion })}
          />
        </List.Field>
      </List.Root>
    </Section.Root>
  );
};
