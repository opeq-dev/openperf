import { POLL_OPTIONS } from "../../testing/constants";
import { getE2eContext } from "../../testing/get-e2e-context";
import { fetchApi } from "../api";
import { type Replay, replaySchema } from "./replay-schema";

export const waitForReplay = async (sessionId: string, isComplete: (replay: Replay) => boolean) => {
  const deadline = Date.now() + POLL_OPTIONS.timeout;

  for (;;) {
    const response = await fetchApi({
      path: `/api/v1/replays/${sessionId}`,
      session: getE2eContext(),
    });
    const replay = response.ok ? replaySchema.parse(await response.json()) : null;

    if (replay && isComplete(replay)) {
      return replay;
    }

    if (Date.now() >= deadline) {
      throw new Error(`Replay ${sessionId} is not complete yet`);
    }

    await Bun.sleep(POLL_OPTIONS.interval);
  }
};
