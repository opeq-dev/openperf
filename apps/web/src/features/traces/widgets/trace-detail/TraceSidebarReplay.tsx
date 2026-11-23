import { Trans, useLingui } from "@lingui/react/macro";
import { Property } from "@openperf/deft";
import { ATTR_SESSION_ID } from "@openperf/shared/attributes";
import { IconVideo } from "@tabler/icons-react";
import { useQuery } from "@tanstack/react-query";

import { buildReplayLink } from "@/features/replays/libs";
import { replayFindOneOptions, type Span, type TraceDetail } from "@/libs/api";

interface TraceSidebarReplayProps {
  root: Pick<Span, "attributes">;
  trace: Pick<TraceDetail, "startTime">;
}

export const TraceSidebarReplay = ({ root, trace }: TraceSidebarReplayProps) => {
  const { t } = useLingui();
  const sessionId = root.attributes[ATTR_SESSION_ID];
  const replay = useQuery({
    ...replayFindOneOptions({ path: { sessionId: sessionId ?? "" } }),
    enabled: Boolean(sessionId),
    retry: false,
  });

  if (!sessionId || !replay.data) {
    return null;
  }

  return (
    <Property.Section heading={t`Replay`}>
      <Property.Link
        icon={<IconVideo />}
        render={buildReplayLink({
          offsetMs: Math.max(
            0,
            new Date(trace.startTime).getTime() - Date.parse(replay.data.startedAt),
          ),
          sessionId,
        })}
      >
        <Trans>Watch this session</Trans>
      </Property.Link>
    </Property.Section>
  );
};
