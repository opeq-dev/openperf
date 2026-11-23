import { useSuspenseQuery } from "@tanstack/react-query";
import { getRouteApi } from "@tanstack/react-router";
import { useRef } from "react";

import { PageLayout } from "@/components/page-layout";
import { replayFindOneOptions } from "@/libs/api";

import { ERROR_LEAD_MS } from "../constants";
import { useReplayer, useReplayEvents, useReplayPlayer } from "../hooks";
import { buildReplayEntries, mergeErrorMarks } from "../libs";
import {
  ReplayHeader,
  ReplayPlayer,
  ReplaySidebar,
  ReplayTimeline,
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
  const entries = buildReplayEntries({ marks, replay });
  const firstError = entries.find((entry) => entry.kind === "error");

  return (
    <PageLayout
      aside={
        <ReplaySidebar
          onSelectErrors={
            firstError && replayer
              ? () => player.seek(Math.max(0, firstError.offsetMs - ERROR_LEAD_MS))
              : undefined
          }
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
      >
        <ReplayTimeline
          currentMs={player.currentMs}
          entries={entries}
          onSelect={player.seek}
          replay={replay}
        />
      </ReplayPlayer>
    </PageLayout>
  );
};
