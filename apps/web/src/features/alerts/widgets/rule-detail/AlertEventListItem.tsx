import { useLingui } from "@lingui/react/macro";
import { Badge, List } from "@openperf/deft";

import { Timestamp } from "@/components/timestamp";
import type { AlertEvent } from "@/libs/api";
import { formatNumber } from "@/libs/format";
import { alertEventTypeLabels } from "@/libs/vocabulary";

import { AlertDeliveryStatus } from "./AlertDeliveryStatus";

const eventTypeTones = {
  new: "danger",
  regressed: "danger",
  spike: "danger",
  firing: "danger",
  resolved: "neutral",
  test: "neutral",
} as const;

interface AlertEventListItemProps {
  event: AlertEvent;
}

export const AlertEventListItem = ({ event }: AlertEventListItemProps) => {
  const { t, i18n } = useLingui();

  const details = [
    event.group ? `${event.group.type}: ${event.group.message}` : null,
    event.value === null ? null : t`Value ${formatNumber(event.value, i18n)}`,
    event.environments.length > 0
      ? new Intl.ListFormat(i18n.locale).format(event.environments)
      : null,
  ].filter((item) => item !== null);

  return (
    <List.Item layout="stacked">
      <div className="flex min-w-0 items-center gap-2">
        <Badge.Root tone={eventTypeTones[event.type]}>
          {alertEventTypeLabels[event.type]}
        </Badge.Root>
        <Timestamp className="text-body-md text-muted" date={event.createdAt} />
      </div>
      {details.length > 0 && (
        <List.Description className="line-clamp-2">{details.join(" · ")}</List.Description>
      )}
      {event.deliveries.length > 0 ? (
        <div className="flex flex-wrap gap-1">
          {event.deliveries.map((delivery) => (
            <AlertDeliveryStatus delivery={delivery} key={delivery.id} />
          ))}
        </div>
      ) : (
        <List.Description>{t`No channels or subscribers to notify.`}</List.Description>
      )}
    </List.Item>
  );
};
