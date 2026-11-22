import { Badge } from "@openperf/deft";

import type { AlertDelivery } from "@/libs/api";
import { alertDeliveryStatusLabels } from "@/libs/vocabulary";

import { AlertChannelIcon, ErrorTooltip } from "../../components";

const deliveryStatusTones = {
  pending: "neutral",
  sent: "neutral",
  failed: "danger",
  skipped: "neutral",
} as const;

interface AlertDeliveryStatusProps {
  delivery: AlertDelivery;
}

export const AlertDeliveryStatus = ({ delivery }: AlertDeliveryStatusProps) => (
  <ErrorTooltip error={delivery.error}>
    <Badge.Root className="max-w-full" tone={deliveryStatusTones[delivery.status]}>
      <AlertChannelIcon channel={delivery.channel} className="size-3 shrink-0" />
      <span className="truncate">{delivery.recipient}</span>
      <span>· {alertDeliveryStatusLabels[delivery.status]}</span>
    </Badge.Root>
  </ErrorTooltip>
);
