import { useLingui } from "@lingui/react/macro";

import { SettingsPage } from "../components";
import { PasskeysSection, ProfileSection, SessionsSection } from "../widgets";

export const SettingsAccountPage = () => {
  const { t } = useLingui();

  return (
    <SettingsPage description={t`Your profile, passkeys and sessions.`} title={t`Account`}>
      <ProfileSection />
      <PasskeysSection />
      <SessionsSection />
    </SettingsPage>
  );
};
