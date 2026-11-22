import { useLingui } from "@lingui/react/macro";

import { AlertEmailSection } from "@/features/alerts/widgets";

import { SettingsPage } from "../components";
import { NotificationUpdatesSection } from "../widgets";

export const SettingsNotificationsPage = () => {
  const { t } = useLingui();

  return (
    <SettingsPage description={t`Emails OpenPerf sends you.`} title={t`Notifications`}>
      <AlertEmailSection />
      <NotificationUpdatesSection />
    </SettingsPage>
  );
};
