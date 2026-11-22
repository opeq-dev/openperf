import { createBoss, createDatabase } from "@openperf/server/postgres";
import { vi } from "vite-plus/test";

export const createFakeBoss = () => {
  const { client, database } = createDatabase({ url: "postgresql://test:test@127.0.0.1:1/test" });
  const boss = createBoss({ client });
  const work = vi.spyOn(boss, "work").mockResolvedValue("worker");
  const send = vi.spyOn(boss, "send").mockResolvedValue("job");

  return {
    boss,
    database,
    getQueues: () => work.mock.calls.map(([name]) => name),
    runJob: async (queue: string, data: object = {}) => {
      const handler = work.mock.calls.find(([name]) => name === queue)?.at(-1);

      if (typeof handler !== "function") {
        throw new TypeError(`No worker for ${queue}`);
      }

      await handler([
        {
          data,
          expireInSeconds: 60,
          heartbeatSeconds: null,
          id: "job-1",
          name: queue,
          retryCount: 0,
          signal: new AbortController().signal,
        },
      ]);
    },
    send,
  };
};
