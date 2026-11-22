import type { I18n } from "@lingui/core";
import { type DataTableColumnDef, Stat } from "@openperf/deft";

import type { ComparedQueryGroup } from "@/libs/api";

import { healthTones } from "../../constants";
import { formatMetricChange } from "../../libs";

interface CreateAvgChangeColumnParams {
  header: string;
  i18n: I18n;
}

export const createAvgChangeColumn = ({
  header,
  i18n,
}: CreateAvgChangeColumnParams): DataTableColumnDef<ComparedQueryGroup> => {
  return {
    id: "avgChange",
    header: () => header,
    cell: ({ row }) => (
      <Stat.Delta tone={healthTones[row.original.health].status}>
        {formatMetricChange({
          i18n,
          unit: "duration",
          value: row.original.avg,
          previous: row.original.previousAvg,
        })}
      </Stat.Delta>
    ),
    meta: { kind: "number", width: 112 },
  };
};
