import { Trans, useLingui } from "@lingui/react/macro";
import { Block, DataTable } from "@openperf/deft";

import { buildErrorLink } from "@/features/errors/libs";
import type { TraceError } from "@/libs/api";
import { useOrganization } from "@/providers/organization-provider";

import { createTraceErrorColumns } from "./createTraceErrorColumns";

interface TraceErrorsProps {
  errors: readonly TraceError[];
}

export const TraceErrors = ({ errors }: TraceErrorsProps) => {
  const { t, i18n } = useLingui();
  const { projects } = useOrganization();

  return errors.length > 0 ? (
    <Block.Root aria-label={t`Errors`} id="trace-errors">
      <Block.Header>
        <Block.Title>
          <Trans>Errors</Trans>
        </Block.Title>
        <Block.Meta>{new Intl.NumberFormat(i18n.locale).format(errors.length)}</Block.Meta>
      </Block.Header>
      <DataTable
        columns={createTraceErrorColumns({
          project: (projectId) => projects.find((item) => item.id === projectId),
        })}
        data={errors}
        hideHeader={true}
        link={(error) => (error.groupId ? { render: buildErrorLink(error.groupId) } : undefined)}
      />
    </Block.Root>
  ) : null;
};
