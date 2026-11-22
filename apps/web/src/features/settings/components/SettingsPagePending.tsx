import { Skeleton } from "@openperf/deft";

import { SettingsPage } from "./SettingsPage";

export const SettingsPagePending = () => (
  <SettingsPage title={<Skeleton.Root className="h-5.5 w-40" />}>
    <Skeleton.Root className="h-26 rounded-lg" />
  </SettingsPage>
);
