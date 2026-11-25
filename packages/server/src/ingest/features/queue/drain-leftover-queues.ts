import { LEFTOVER_CHECK_MS } from "./constants";
import { createDrainer } from "./create-drainer";

type DrainLeftoverQueuesParams = {
  checkMs?: number | undefined;
} & Parameters<typeof createDrainer>[0];

// TODO: remove once every deployment has drained the queues written before the journal.
export const drainLeftoverQueues = ({ checkMs, ...params }: DrainLeftoverQueuesParams) => {
  const drainer = createDrainer(params);

  const timer = setInterval(() => {
    void drainer
      .stats()
      .then(async ({ inFlight, pending, retry }) => {
        if (inFlight + pending + retry === 0) {
          clearInterval(timer);
          await drainer.stop();
        }
      })
      .catch(() => undefined);
  }, checkMs ?? LEFTOVER_CHECK_MS);

  timer.unref();
  drainer.start();

  return {
    stop: async () => {
      clearInterval(timer);
      await drainer.stop();
    },
  };
};
