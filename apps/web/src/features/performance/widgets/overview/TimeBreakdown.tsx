import { useLingui } from "@lingui/react/macro";
import { Meter } from "@openperf/deft";

import type { OpTimeShare } from "@/libs/api";

import { getMaxShare } from "../../libs";
import { createOpShareColumns } from "./createOpShareColumns";
import { OverviewTable } from "./OverviewTable";

interface TimeBreakdownProps {
  changeHeader: string;
  rows: OpTimeShare[] | undefined;
}

export const TimeBreakdown = ({ changeHeader, rows }: TimeBreakdownProps) => {
  const { i18n, t } = useLingui();
  const shares = rows ?? [];

  return (
    <OverviewTable
      before={
        <Meter.Parts
          aria-hidden={true}
          className="my-1"
          legend={false}
          parts={shares.map((row, index) => ({
            id: String(index),
            label: row.op ?? t`Other`,
            value: row.share,
          }))}
        />
      }
      columns={createOpShareColumns({
        changeHeader,
        i18n,
        maxShare: getMaxShare(shares.map((row) => row.share)),
      })}
      emptyMessage={t`No spans inside server transactions in this range.`}
      getRowId={(row) => String(shares.indexOf(row))}
      rows={rows}
      title={t`Where server time goes`}
    />
  );
};
