import type { Replayer } from "@rrweb/replay";
import { useEffect, useState } from "react";

import type { ReplayPeriod } from "../libs";

interface UseReplayPlayerParams {
  durationMs: number;
  inactive: readonly ReplayPeriod[] | undefined;
  replayer: null | Replayer;
  startMs: number;
}

export const useReplayPlayer = ({
  durationMs,
  inactive,
  replayer,
  startMs,
}: UseReplayPlayerParams) => {
  const [currentMs, setCurrentMs] = useState(startMs);
  const [playing, setPlaying] = useState(false);
  const [skipInactive, setSkipInactive] = useState(true);
  const [speed, setSpeed] = useState(1);

  useEffect(() => {
    if (!replayer || !playing) {
      return undefined;
    }

    const stop = () => setPlaying(false);
    let frame = requestAnimationFrame(function tick() {
      const current = replayer.getCurrentTime();
      const idle = skipInactive
        ? inactive?.find((period) => current >= period.startMs && current < period.endMs)
        : undefined;

      if (idle) {
        replayer.play(idle.endMs);
      }

      setCurrentMs(idle?.endMs ?? current);
      frame = requestAnimationFrame(tick);
    });

    replayer.on("finish", stop);

    return () => {
      cancelAnimationFrame(frame);
      replayer.off("finish", stop);
    };
  }, [inactive, playing, replayer, skipInactive]);

  return {
    currentMs: Math.min(currentMs, durationMs),
    playing: playing && replayer !== null,
    setSkipInactive,
    skipInactive,
    speed,
    changeSpeed: (next: number) => {
      replayer?.setConfig({ speed: next });
      setSpeed(next);
    },
    seek: (offsetMs: number) => {
      if (playing) {
        replayer?.play(offsetMs);
      } else {
        replayer?.pause(offsetMs);
      }

      setCurrentMs(offsetMs);
    },
    toggle: () => {
      if (playing) {
        replayer?.pause();
      } else {
        replayer?.play(currentMs >= durationMs ? 0 : currentMs);
      }

      setPlaying(!playing);
    },
  };
};
