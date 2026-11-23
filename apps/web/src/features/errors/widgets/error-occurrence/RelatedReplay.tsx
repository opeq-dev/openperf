import { Trans, useLingui } from "@lingui/react/macro";
import { Block, Button } from "@openperf/deft";
import { ATTR_SESSION_ID } from "@openperf/shared/attributes";
import { IconPlayerPlay } from "@tabler/icons-react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";

import { ReplayUser } from "@/features/replays/components";
import { ERROR_LEAD_MS } from "@/features/replays/constants";
import { buildReplayLink } from "@/features/replays/libs";
import { type ErrorOccurrence, replayFindOneOptions } from "@/libs/api";
import { formatDuration, formatMediumDateTime } from "@/libs/format";
import { useDateTimeOptions } from "@/providers/preferences-provider";

interface RelatedReplayProps {
  occurrence: Pick<ErrorOccurrence, "attributes" | "timestamp">;
}

export const RelatedReplay = ({ occurrence }: RelatedReplayProps) => {
  const { i18n, t } = useLingui();
  const dateTime = useDateTimeOptions();
  const sessionId = occurrence.attributes[ATTR_SESSION_ID];
  const replay = useQuery({
    ...replayFindOneOptions({ path: { sessionId: sessionId ?? "" } }),
    enabled: Boolean(sessionId),
    retry: false,
  });

  if (!sessionId || !replay.data) {
    return null;
  }

  return (
    <Block.Root aria-label={t`Replay`}>
      <Block.Header>
        <Block.Title>
          <Trans>Replay</Trans>
        </Block.Title>
        <Block.Meta>{formatDuration(replay.data.durationMs, i18n)}</Block.Meta>
        <Block.Actions>
          <Link
            from="/$organizationSlug"
            params={{ sessionId }}
            to="/$organizationSlug/replays/$sessionId"
          >
            <Trans>Open session</Trans>
          </Link>
        </Block.Actions>
      </Block.Header>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <span className="flex min-w-0 items-center gap-2 font-medium text-secondary">
          <ReplayUser user={replay.data.user} />
        </span>
        <span className="text-muted">
          {[
            `${replay.data.browserName} ${replay.data.browserVersion}`.trim(),
            replay.data.osName,
            formatMediumDateTime({
              ...dateTime,
              locale: i18n.locale,
              seconds: false,
              value: new Date(replay.data.startedAt),
            }),
          ]
            .filter(Boolean)
            .join(" · ")}
        </span>
        <Button.Root
          className="ml-auto"
          render={buildReplayLink({
            offsetMs: Math.max(
              0,
              Date.parse(occurrence.timestamp) - Date.parse(replay.data.startedAt) - ERROR_LEAD_MS,
            ),
            sessionId,
          })}
          size="sm"
        >
          <IconPlayerPlay />
          <Trans>Watch from 10 seconds before</Trans>
        </Button.Root>
      </div>
    </Block.Root>
  );
};
