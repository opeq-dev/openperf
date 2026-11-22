import { useLingui } from "@lingui/react/macro";
import { Empty, List, Section } from "@openperf/deft";

import type { AlertEvent } from "@/libs/api";

import { AlertEventListItem } from "./AlertEventListItem";

interface AlertEventsSectionProps {
  events: AlertEvent[];
}

export const AlertEventsSection = ({ events }: AlertEventsSectionProps) => {
  const { t } = useLingui();

  return (
    <Section.Root>
      <Section.Header>
        <Section.Title>{t`Recent notifications`}</Section.Title>
      </Section.Header>
      {events.length === 0 ? (
        <List.Root>
          <List.Empty>
            <Empty.Title>{t`Nothing sent yet`}</Empty.Title>
          </List.Empty>
        </List.Root>
      ) : (
        <List.Root>
          {events.map((event) => (
            <AlertEventListItem event={event} key={event.id} />
          ))}
        </List.Root>
      )}
    </Section.Root>
  );
};
