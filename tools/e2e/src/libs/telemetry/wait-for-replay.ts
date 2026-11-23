import { inject, vi } from "vite-plus/test";

import { POLL_OPTIONS } from "../../testing/constants";
import { fetchApi } from "../api";
import { type Replay, replaySchema } from "./replay-schema";

export const waitForReplay = (sessionId: string, isComplete: (replay: Replay) => boolean) => {
  return vi.waitFor(async () => {
    const response = await fetchApi({
      path: `/api/v1/replays/${sessionId}`,
      session: inject("e2e"),
    });
    const replay = response.ok ? replaySchema.parse(await response.json()) : null;

    if (!replay || !isComplete(replay)) {
      throw new Error(`Replay ${sessionId} is not complete yet`);
    }

    return replay;
  }, POLL_OPTIONS);
};
