import { Trans, useLingui } from "@lingui/react/macro";
import { Block, DataTable } from "@openperf/deft";
import { Link } from "@tanstack/react-router";

import { buildTraceLink } from "@/features/traces/libs";
import { createTraceColumns } from "@/features/traces/widgets";
import type { TransactionDetail } from "@/libs/api";
import { useOrganization } from "@/providers/organization-provider";
import { useDateTimeOptions } from "@/providers/preferences-provider";

interface TransactionTracesProps {
  detail: Pick<TransactionDetail, "slowest" | "transaction">;
}

export const TransactionTraces = ({ detail }: TransactionTracesProps) => {
  const { t, i18n } = useLingui();
  const dateTime = useDateTimeOptions();
  const { projects } = useOrganization();

  return detail.slowest.length > 0 ? (
    <Block.Root aria-label={t`Slowest traces`}>
      <Block.Header>
        <Block.Title>
          <Trans>Slowest traces</Trans>
        </Block.Title>
        <Block.Actions>
          <Link
            from="/$organizationSlug"
            search={{ name: detail.transaction }}
            to="/$organizationSlug/traces"
          >
            <Trans>Open in Traces</Trans>
          </Link>
        </Block.Actions>
      </Block.Header>
      <DataTable
        columns={createTraceColumns({
          dateTime,
          i18n,
          project: (projectId) => projects.find((item) => item.id === projectId),
        })}
        data={detail.slowest}
        getRowId={(trace) => `${trace.projectId}:${trace.traceId}`}
        hideHeader={true}
        link={(trace) => ({ render: buildTraceLink({ traceId: trace.traceId }) })}
      />
    </Block.Root>
  ) : null;
};
