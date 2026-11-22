import { useLingui } from "@lingui/react/macro";

import { SettingsPage } from "../components";
import { PreferencesAppearanceSection, PreferencesRegionSection } from "../widgets";

export const SettingsPreferencesPage = () => {
  const { t } = useLingui();

  return (
    <SettingsPage
      description={t`Theme, language and date format in this browser.`}
      title={t`Preferences`}
    >
      <PreferencesAppearanceSection />
      <PreferencesRegionSection />
    </SettingsPage>
  );
};
