import type { MessageDescriptor } from "@lingui/core";
import { msg } from "@lingui/core/macro";
import { Plural, Trans, useLingui } from "@lingui/react/macro";
import { Button, Dialog, Dot, type DotProps, Empty, List, Section } from "@openperf/deft";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useState } from "react";

import { Timestamp } from "@/components/timestamp";
import { type WebhookDelivery, webhookFindDeliveriesInfiniteOptions } from "@/libs/api";
import { cursorPaging, getInfiniteRows } from "@/libs/react-query";

import { WebhookDeliveryDialog } from "./WebhookDeliveryDialog";

const deliveryStatuses: Record<
  WebhookDelivery["status"],
  { label: MessageDescriptor; tone: DotProps["tone"] }
> = {
  sent: { label: msg`Sent`, tone: "success" },
  failed: { label: msg`Failed`, tone: "error" },
  pending: { label: msg`Pending`, tone: "debug" },
};

interface WebhookDeliveriesSectionProps {
  webhookId: string;
}

export const WebhookDeliveriesSection = ({ webhookId }: WebhookDeliveriesSectionProps) => {
  const { t, i18n } = useLingui();
  const [handle] = useState(() => Dialog.createHandle<WebhookDelivery>());
  const deliveries = useInfiniteQuery({
    ...webhookFindDeliveriesInfiniteOptions({ path: { id: webhookId }, query: { limit: 20 } }),
    ...cursorPaging,
  });
  const { rows, loadMore } = getInfiniteRows(deliveries);

  return (
    <Section.Root>
      <Section.Header>
        <Section.Title>{t`Recent deliveries`}</Section.Title>
      </Section.Header>
      <List.Root>
        {deliveries.isSuccess && rows.length === 0 && (
          <List.Empty>
            <Empty.Title>
              <Trans>No deliveries yet</Trans>
            </Empty.Title>
            <Empty.Description>
              <Trans>Send a test event to check that the endpoint responds.</Trans>
            </Empty.Description>
          </List.Empty>
        )}
        {rows.map((delivery) => (
          <List.Item
            key={delivery.id}
            render={<Dialog.Trigger handle={handle} nativeButton={false} payload={delivery} />}
          >
            <List.Header>
              <List.Label>{delivery.eventType}</List.Label>
              <List.Description>
                {delivery.responseStatus === null
                  ? t`No response`
                  : t`HTTP ${delivery.responseStatus}`}
                {" · "}
                <Plural one="# attempt" other="# attempts" value={delivery.attempts} />
                {" · "}
                <Timestamp date={delivery.createdAt} display="relative" />
              </List.Description>
            </List.Header>
            <span className="flex w-20 shrink-0">
              <Dot.Root tone={deliveryStatuses[delivery.status].tone}>
                {i18n._(deliveryStatuses[delivery.status].label)}
              </Dot.Root>
            </span>
            <List.Chevron />
          </List.Item>
        ))}
      </List.Root>
      {deliveries.hasNextPage && (
        <Button.Root
          className="self-center"
          loading={deliveries.isFetchingNextPage}
          onClick={loadMore}
          size="sm"
          variant="ghost"
        >
          <Trans>Load more</Trans>
        </Button.Root>
      )}
      <WebhookDeliveryDialog handle={handle} />
    </Section.Root>
  );
};
