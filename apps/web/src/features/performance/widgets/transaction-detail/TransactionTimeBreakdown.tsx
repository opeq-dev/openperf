import { Trans, useLingui } from "@lingui/react/macro";
import { Block, DataTable } from "@openperf/deft";

import type { TransactionDetail } from "@/libs/api";

import { createTimeBreakdownColumns } from "./createTimeBreakdownColumns";

interface TransactionTimeBreakdownProps {
  detail: Pick<TransactionDetail, "breakdown" | "summary">;
}

export const TransactionTimeBreakdown = ({ detail }: TransactionTimeBreakdownProps) => {
  const { t, i18n } = useLingui();
  const total = detail.breakdown.reduce((sum, row) => sum + row.timeSpent, 0);

  return detail.breakdown.length > 0 ? (
    <Block.Root aria-label={t`Where time goes`}>
      <Block.Header>
        <Block.Title>
          <Trans>Where time goes</Trans>
        </Block.Title>
      </Block.Header>
      <DataTable
        columns={createTimeBreakdownColumns({ count: detail.summary.count, i18n, total })}
        data={detail.breakdown}
        density="compact"
        getRowId={(row) => row.op}
        hideHeader={true}
      />
    </Block.Root>
  ) : null;
};
