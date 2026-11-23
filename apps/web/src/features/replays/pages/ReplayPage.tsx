import { useSuspenseQuery } from "@tanstack/react-query";
import { getRouteApi } from "@tanstack/react-router";
import { useRef } from "react";

import { PageLayout } from "@/components/page-layout";
import { replayFindOneOptions } from "@/libs/api";

import { useReplayer, useReplayEvents, useReplayPlayer } from "../hooks";
import { mergeErrorMarks } from "../libs";
import {
  ReplayConsole,
  ReplayErrors,
  ReplayHeader,
  ReplayLogs,
  ReplayPlayer,
  ReplayRequests,
  ReplaySidebar,
  ReplayToolbar,
} from "../widgets";

const route = getRouteApi("/$organizationSlug/_app/replays/$sessionId");

export const ReplayPage = () => {
  const { sessionId } = route.useParams();
  const search = route.useSearch();
  const { data: replay } = useSuspenseQuery(replayFindOneOptions({ path: { sessionId } }));
  const recording = useReplayEvents(sessionId);
  const rootRef = useRef<HTMLDivElement>(null);
  const events = recording.data?.events;
  const startMs = (search.t ?? 0) * 1000;
  const durationMs = events?.length
    ? (events.at(-1)?.timestamp ?? 0) - (events[0]?.timestamp ?? 0)
    : replay.durationMs;
  const { replayer, viewport } = useReplayer({ events, rootRef, startMs });
  const player = useReplayPlayer({
    durationMs,
    inactive: recording.data?.inactive,
    replayer,
    startMs,
  });
  const marks = mergeErrorMarks({ marks: recording.data?.marks ?? [], replay });

  return (
    <PageLayout
      aside={
        <ReplaySidebar
          pages={marks.filter((mark) => mark.kind === "navigation").length}
          replay={replay}
        />
      }
      header={<ReplayHeader replay={replay} />}
      toolbar={<ReplayToolbar replay={replay} />}
    >
      <ReplayPlayer
        durationMs={durationMs}
        inactive={recording.data?.inactive ?? []}
        marks={marks}
        pending={!replayer && !recording.isError}
        player={player}
        ready={replayer !== null}
        replay={replay}
        rootRef={rootRef}
        viewport={viewport}
      />
      <ReplayErrors marks={marks} onSelect={player.seek} replay={replay} />
      <ReplayRequests marks={marks} onSelect={player.seek} />
      <ReplayConsole marks={marks} onSelect={player.seek} />
      <ReplayLogs replay={replay} />
    </PageLayout>
  );
};
