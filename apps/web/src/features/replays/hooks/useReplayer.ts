import type { Replayer } from "@rrweb/replay";
import { type RefObject, useEffect, useState } from "react";

import type { ReplayEvent } from "../libs";

interface UseReplayerParams {
  events: ReplayEvent[] | undefined;
  rootRef: RefObject<HTMLDivElement | null>;
  startMs: number;
}

export const useReplayer = ({ events, rootRef, startMs }: UseReplayerParams) => {
  const [replayer, setReplayer] = useState<null | Replayer>(null);
  const [viewport, setViewport] = useState({ height: 0, width: 0 });

  useEffect(() => {
    const root = rootRef.current;

    if (!root || !events || events.length < 2) {
      return undefined;
    }

    let created: Replayer | undefined;
    let disposed = false;

    void import("@rrweb/replay").then(({ Replayer: ReplayerClass }) => {
      if (disposed) {
        return;
      }

      created = new ReplayerClass(events, {
        mouseTail: false,
        root,
        showWarning: false,
        triggerFocus: false,
      });
      created.on("resize", (dimension) => {
        if (
          typeof dimension === "object" &&
          dimension !== null &&
          "width" in dimension &&
          "height" in dimension
        ) {
          setViewport({ height: Number(dimension.height), width: Number(dimension.width) });
        }
      });
      created.pause(startMs);
      setReplayer(created);
    });

    return () => {
      disposed = true;
      created?.destroy();
      setReplayer(null);
    };
  }, [events, rootRef, startMs]);

  return { replayer, viewport };
};
