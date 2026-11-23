import { Trans, useLingui } from "@lingui/react/macro";
import { Block } from "@openperf/deft";
import { Link } from "@tanstack/react-router";

import { LogListTable } from "@/features/logs/widgets";
import type { ReplayDetail } from "@/libs/api";
import { formatNumber } from "@/libs/format";
import { useOrganization } from "@/providers/organization-provider";

interface ReplayLogsProps {
  replay: Pick<ReplayDetail, "endedAt" | "logs" | "sessionId" | "startedAt">;
}

export const ReplayLogs = ({ replay }: ReplayLogsProps) => {
  const { i18n, t } = useLingui();
  const { projects } = useOrganization();

  return replay.logs.length > 0 ? (
    <Block.Root aria-label={t`Logs`}>
      <Block.Header>
        <Block.Title>
          <Trans>Logs</Trans>
        </Block.Title>
        <Block.Meta>{formatNumber(replay.logs.length, i18n)}</Block.Meta>
        <Block.Actions>
          <Link
            from="/$organizationSlug"
            search={{ sessionId: replay.sessionId, from: replay.startedAt, to: replay.endedAt }}
            to="/$organizationSlug/logs"
          >
            <Trans>Open in Logs</Trans>
          </Link>
        </Block.Actions>
      </Block.Header>
      <LogListTable hideHeader={true} pending={false} projects={projects} rows={replay.logs} />
    </Block.Root>
  ) : null;
};
