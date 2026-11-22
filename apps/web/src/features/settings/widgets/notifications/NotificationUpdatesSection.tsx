import { useLingui } from "@lingui/react/macro";
import { List, Section, Switch } from "@openperf/deft";
import { IconShieldCheck } from "@tabler/icons-react";
import { useState } from "react";

export const NotificationUpdatesSection = () => {
  const { t } = useLingui();
  const [changelog, setChangelog] = useState(true);

  return (
    <Section.Root>
      <Section.Header>
        <Section.Title>{t`OpenPerf updates`}</Section.Title>
      </Section.Header>
      <List.Root>
        <List.Field htmlFor="notification-changelog" label={t`Changelog`}>
          <Switch.Root
            checked={changelog}
            id="notification-changelog"
            onCheckedChange={setChangelog}
          />
        </List.Field>
        <List.Field label={t`Security advisories`}>
          <span className="flex items-center gap-1.5 text-secondary">
            <IconShieldCheck className="size-3.5 text-subtle" />
            {t`Always on`}
          </span>
        </List.Field>
      </List.Root>
    </Section.Root>
  );
};
