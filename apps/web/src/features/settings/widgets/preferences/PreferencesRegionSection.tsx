import { useLingui } from "@lingui/react/macro";
import { List, Section, Select, Switch } from "@openperf/deft";

import { usePreferences } from "@/providers/preferences-provider";

import { PreferencesLanguageField } from "./PreferencesLanguageField";

export const PreferencesRegionSection = () => {
  const { t } = useLingui();
  const { preferences, updatePreferences } = usePreferences();
  const firstDays = [
    { value: "monday" as const, label: t`Monday` },
    { value: "sunday" as const, label: t`Sunday` },
    { value: "saturday" as const, label: t`Saturday` },
  ];
  const timeZones = [
    { value: "local" as const, label: t`Browser time zone` },
    { value: "utc" as const, label: "UTC" },
  ];

  return (
    <Section.Root>
      <Section.Header>
        <Section.Title>{t`Language and region`}</Section.Title>
      </Section.Header>
      <List.Root>
        <PreferencesLanguageField />
        <List.Field htmlFor="preferences-first-day" label={t`First day of the week`}>
          <Select.Root
            items={firstDays}
            onValueChange={(next: null | typeof preferences.firstDay) =>
              next && updatePreferences({ firstDay: next })
            }
            value={preferences.firstDay}
          >
            <Select.Trigger
              className="w-full justify-between"
              id="preferences-first-day"
              variant="field"
            />
            <Select.Content>
              {firstDays.map((item) => (
                <Select.Item key={item.value} value={item.value}>
                  {item.label}
                </Select.Item>
              ))}
            </Select.Content>
          </Select.Root>
        </List.Field>
        <List.Field htmlFor="preferences-time-zone" label={t`Time zone`}>
          <Select.Root
            items={timeZones}
            onValueChange={(next: null | typeof preferences.timeZone) =>
              next && updatePreferences({ timeZone: next })
            }
            value={preferences.timeZone}
          >
            <Select.Trigger
              className="w-full justify-between"
              id="preferences-time-zone"
              variant="field"
            />
            <Select.Content>
              {timeZones.map((item) => (
                <Select.Item key={item.value} value={item.value}>
                  {item.label}
                </Select.Item>
              ))}
            </Select.Content>
          </Select.Root>
        </List.Field>
        <List.Field htmlFor="preferences-24-hour" label={t`24-hour time`}>
          <Switch.Root
            checked={preferences.use24Hour}
            id="preferences-24-hour"
            onCheckedChange={(use24Hour) => updatePreferences({ use24Hour })}
          />
        </List.Field>
      </List.Root>
    </Section.Root>
  );
};
