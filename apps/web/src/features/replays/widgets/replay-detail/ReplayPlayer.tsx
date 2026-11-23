import { useLingui } from "@lingui/react/macro";
import { PortalContainerContext, useElementSize } from "@openperf/deft";
import { IconWorld } from "@tabler/icons-react";
import { type ReactNode, type Ref, useState } from "react";

import type { ReplaySummary } from "@/libs/api";
import { cn } from "@/libs/tailwind";

import {
  ReplayControls,
  ReplayEventsMenu,
  ReplayScrubber,
  ReplaySettingsMenu,
  ReplayStage,
} from "../../components";
import { useFullscreen, type useReplayPlayer } from "../../hooks";
import { formatViewport, getPagePath, type ReplayMark, type ReplayPeriod } from "../../libs";

interface ReplayPlayerProps {
  children: ReactNode;
  durationMs: number;
  inactive: readonly ReplayPeriod[];
  marks: readonly ReplayMark[];
  pending: boolean;
  player: ReturnType<typeof useReplayPlayer>;
  ready: boolean;
  replay: Pick<ReplaySummary, "url" | "viewport">;
  rootRef: Ref<HTMLDivElement>;
  viewport: { height: number; width: number };
}

export const ReplayPlayer = ({
  children,
  durationMs,
  inactive,
  marks,
  pending,
  player,
  ready,
  replay,
  rootRef,
  viewport,
}: ReplayPlayerProps) => {
  const { i18n } = useLingui();
  const [frame, setFrame] = useState<HTMLDivElement | null>(null);
  const [stageRef, stageSize] = useElementSize<HTMLDivElement>();
  const fullscreen = useFullscreen(frame);

  return (
    <section>
      <div
        className={cn(
          "group/player flex flex-col rounded-lg border border-subtle bg-default",
          "[&:fullscreen]:rounded-none",
          "[&:fullscreen]:border-0",
        )}
        ref={setFrame}
      >
        <PortalContainerContext value={frame ?? undefined}>
          <div className="flex h-9 shrink-0 items-center gap-2 px-3">
            <IconWorld className="size-4 shrink-0 text-icon" />
            <span className="min-w-0 flex-1 truncate text-secondary">
              {marks.findLast((mark) => {
                return mark.kind === "navigation" && mark.offsetMs <= player.currentMs;
              })?.label ?? getPagePath(replay.url)}
            </span>
            <span className="whitespace-nowrap text-muted tabular-nums">
              {formatViewport(replay.viewport, i18n)}
            </span>
          </div>
          <ReplayStage
            pending={pending}
            ratio={
              replay.viewport.height > 0 ? replay.viewport.width / replay.viewport.height : 1.6
            }
            ref={stageRef}
            rootRef={rootRef}
            size={stageSize}
            viewport={viewport}
          />
          <div className="flex shrink-0 flex-col px-3 py-2">
            <ReplayScrubber
              currentMs={player.currentMs}
              disabled={!ready}
              durationMs={durationMs}
              inactive={inactive}
              marks={marks}
              onSeek={player.seek}
            />
            <ReplayControls
              currentMs={player.currentMs}
              disabled={!ready}
              durationMs={durationMs}
              fullscreen={fullscreen.active}
              onToggle={player.toggle}
              onToggleFullscreen={fullscreen.toggle}
              playing={player.playing}
            >
              <ReplayEventsMenu disabled={!ready} marks={marks} onSelect={player.seek} />
              <ReplaySettingsMenu
                disabled={!ready}
                inactiveMs={inactive.reduce((total, period) => {
                  return total + period.endMs - period.startMs;
                }, 0)}
                onSkipInactiveChange={player.setSkipInactive}
                onSpeedChange={player.changeSpeed}
                skipInactive={player.skipInactive}
                speed={player.speed}
              />
            </ReplayControls>
          </div>
          {children}
        </PortalContainerContext>
      </div>
    </section>
  );
};
