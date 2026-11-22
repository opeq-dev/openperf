import { DRAIN_TIMEOUT_MS, QUEUE_POLL_MS } from "../../constants";
import type { ClickhouseTarget, StepResult } from "../../types";
import { countStored } from "./count-stored";

interface WaitForStoredParams {
  accepted: StepResult["accepted"];
  clickhouse: ClickhouseTarget;
  runId: string;
}

export const waitForStored = async ({ accepted, clickhouse, runId }: WaitForStoredParams) => {
  const startedAt = performance.now();

  const poll = async (): Promise<Pick<StepResult, "drainMs" | "stored">> => {
    const stored = await countStored({ clickhouse, runId });
    const elapsedMs = performance.now() - startedAt;

    if (
      stored.spans.stored >= accepted.spans &&
      stored.logs.stored >= accepted.logs &&
      stored.errors.stored >= accepted.errors
    ) {
      return { stored, drainMs: elapsedMs };
    }

    if (elapsedMs > DRAIN_TIMEOUT_MS) {
      return { stored, drainMs: null };
    }

    await Bun.sleep(QUEUE_POLL_MS);

    return poll();
  };

  return poll();
};
