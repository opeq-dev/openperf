import { Trans, useLingui } from "@lingui/react/macro";
import { Block } from "@openperf/deft";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";

import { LogListTable } from "@/features/logs/widgets";
import { buildTraceLogsSearch } from "@/features/traces/libs";
import { type ErrorOccurrence, traceFindOneOptions } from "@/libs/api";
import { useOrganization } from "@/providers/organization-provider";

interface RelatedLogsProps {
  occurrence: Pick<ErrorOccurrence, "projectId" | "traceId">;
}

export const RelatedLogs = ({ occurrence }: RelatedLogsProps) => {
  const { t } = useLingui();
  const { projects } = useOrganization();
  const { data: trace } = useQuery({
    ...traceFindOneOptions({
      path: { traceId: occurrence.traceId ?? "" },
      query: { projectIds: [occurrence.projectId] },
    }),
    enabled: Boolean(occurrence.traceId),
    placeholderData: keepPreviousData,
  });

  if (!occurrence.traceId || !trace || trace.logCount === 0) {
    return null;
  }

  return (
    <Block.Root aria-label={t`Logs`}>
      <Block.Header>
        <Block.Title>
          <Trans>Logs</Trans>
        </Block.Title>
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
  );
};
