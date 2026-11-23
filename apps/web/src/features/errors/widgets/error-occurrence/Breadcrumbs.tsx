import { Trans, useLingui } from "@lingui/react/macro";
import { Block, Table } from "@openperf/deft";

import type { ErrorOccurrence } from "@/libs/api";
import { formatClockTime } from "@/libs/format";
import { useDateTimeOptions } from "@/providers/preferences-provider";

import { toBreadcrumbRequest } from "../../libs";
import { BreadcrumbRequestCell } from "./BreadcrumbRequestCell";

interface BreadcrumbsProps {
  occurrence: Pick<ErrorOccurrence, "breadcrumbs">;
}

export const Breadcrumbs = ({ occurrence }: BreadcrumbsProps) => {
  const { i18n, t } = useLingui();
  const dateTime = useDateTimeOptions();

  if (occurrence.breadcrumbs.length === 0) {
    return null;
  }

  return (
    <Block.Root aria-label={t`Breadcrumbs`}>
      <Block.Header>
        <Block.Title>
          <Trans>Breadcrumbs</Trans>
        </Block.Title>
      </Block.Header>
      <Table.Root columns="6rem minmax(0,1fr) auto" density="compact">
        <Table.Header>
          <Table.HeaderCell>
            <Trans>Event</Trans>
          </Table.HeaderCell>
          <Table.HeaderCell>
            <Trans>Details</Trans>
          </Table.HeaderCell>
          <Table.HeaderCell align="end">
            <Trans>Time</Trans>
          </Table.HeaderCell>
        </Table.Header>
        <Table.Body>
          {[...occurrence.breadcrumbs.entries()].map(([position, breadcrumb]) => {
            const request = toBreadcrumbRequest(breadcrumb);

            return (
              <Table.Row key={position}>
                <Table.Cell
                  area="title"
                  tone={
                    breadcrumb.level === "error" || breadcrumb.level === "fatal"
                      ? "default"
                      : "muted"
                  }
                  truncate={true}
                  weight="medium"
                >
                  {breadcrumb.category}
                </Table.Cell>
                {request ? (
                  <BreadcrumbRequestCell request={request} />
                ) : (
                  <Table.Cell area="aside" tone="secondary" truncate={true}>
                    {breadcrumb.message ??
                      Object.entries(breadcrumb.data)
                        .map(([key, value]) => `${key}=${value}`)
                        .join(" ")}
                  </Table.Cell>
                )}
                <Table.Cell area="meta" numeric={true} tone="icon">
                  {formatClockTime({
                    ...dateTime,
                    locale: i18n.locale,
                    value: breadcrumb.timestamp,
                  })}
                </Table.Cell>
              </Table.Row>
            );
          })}
        </Table.Body>
      </Table.Root>
    </Block.Root>
  );
};
