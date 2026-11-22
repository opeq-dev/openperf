import { Trans, useLingui } from "@lingui/react/macro";
import { Block } from "@openperf/deft";
import { Link } from "@tanstack/react-router";

import { LogListTable } from "@/features/logs/widgets";
import type { TraceDetail } from "@/libs/api";
import { formatNumber } from "@/libs/format";
import { useOrganization } from "@/providers/organization-provider";

import { buildTraceLogsSearch } from "../../libs";

interface TraceLogsProps {
  trace: TraceDetail;
}

export const TraceLogs = ({ trace }: TraceLogsProps) => {
  const { t, i18n } = useLingui();
  const { projects } = useOrganization();

  return trace.logCount > 0 ? (
    <Block.Root aria-label={t`Logs`} id="trace-logs">
      <Block.Header>
        <Block.Title>
          <Trans>Logs</Trans>
        </Block.Title>
        <Block.Meta>{formatNumber(trace.logCount, i18n)}</Block.Meta>
        <Block.Actions>
          <Link
            from="/$organizationSlug"
            search={buildTraceLogsSearch(trace)}
            to="/$organizationSlug/logs"
          >
            <Trans>Open in Logs</Trans>
          </Link>
        </Block.Actions>
      </Block.Header>
      <LogListTable hideHeader={true} pending={false} projects={projects} rows={trace.logs} />
    </Block.Root>
  ) : null;
};
