import { Trans, useLingui } from "@lingui/react/macro";
import { Block, DataTable } from "@openperf/deft";

import type { DependencyCaller } from "@/libs/api";
import { formatNumber } from "@/libs/format";

import { buildTransactionLink } from "../../libs";
import { createCallerColumns } from "./createCallerColumns";

interface DependencyCallersProps {
  callers: DependencyCaller[];
}

export const DependencyCallers = ({ callers }: DependencyCallersProps) => {
  const { t, i18n } = useLingui();

  return callers.length > 0 ? (
    <Block.Root aria-label={t`Found in`}>
      <Block.Header>
        <Block.Title>
          <Trans>Found in</Trans>
        </Block.Title>
        <Block.Meta>{formatNumber(callers.length, i18n)}</Block.Meta>
      </Block.Header>
      <DataTable
        columns={createCallerColumns(i18n)}
        data={callers}
        getRowId={(caller) => `${caller.platform}:${caller.op}:${caller.transaction}`}
        link={(caller) => ({
          render: buildTransactionLink({
            name: caller.transaction,
            platform: caller.platform,
            op: caller.op,
          }),
        })}
      />
    </Block.Root>
  ) : null;
};
