import { useLingui } from "@lingui/react/macro";
import { List, Select } from "@openperf/deft";

import { writeCookie } from "@/libs/cookie";
import { availableLocales, getLocaleName, LOCALE_COOKIE } from "@/libs/i18n";

export const PreferencesLanguageField = () => {
  const { t, i18n } = useLingui();
  const locales = availableLocales.map((locale) => ({
    value: locale,
    label: getLocaleName(locale),
  }));

  return (
    <List.Field htmlFor="preferences-language" label={t`Interface language`}>
      <Select.Root
        items={locales}
        onValueChange={(next: null | string) => {
          if (next && next !== i18n.locale) {
            writeCookie(LOCALE_COOKIE, next);
            window.location.reload();
          }
        }}
        value={i18n.locale}
      >
        <Select.Trigger
          className="w-full justify-between"
          id="preferences-language"
          variant="field"
        />
        <Select.Content>
          {locales.map((item) => (
            <Select.Item key={item.value} value={item.value}>
              {item.label}
            </Select.Item>
          ))}
        </Select.Content>
      </Select.Root>
    </List.Field>
  );
};
