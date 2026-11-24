import { useLingui } from "@lingui/react/macro";
import { List, Section } from "@openperf/deft";
import { IconShieldCheck } from "@tabler/icons-react";

export const NotificationUpdatesSection = () => {
  const { t } = useLingui();

  return (
    <Section.Root>
      <Section.Header>
        <Section.Title>{t`OpenPerf updates`}</Section.Title>
      </Section.Header>
      <List.Root>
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
