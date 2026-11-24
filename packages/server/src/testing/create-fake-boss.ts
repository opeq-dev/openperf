import { vi } from "bun:test";

import { createBoss, createDatabase } from "../platform/postgres";

export const createFakeBoss = () => {
  const { client, database } = createDatabase({ url: "postgresql://test:test@127.0.0.1:1/test" });
  const boss = createBoss({ client });
  const createQueue = vi.spyOn(boss, "createQueue").mockResolvedValue();
  const getQueue = vi.spyOn(boss, "getQueue").mockResolvedValue(null);
  const schedule = vi.spyOn(boss, "schedule").mockResolvedValue();
  const send = vi.spyOn(boss, "send").mockResolvedValue("job");
  const updateQueue = vi.spyOn(boss, "updateQueue").mockResolvedValue();
  const work = vi.spyOn(boss, "work").mockResolvedValue("worker");

  return {
    boss,
    createQueue,
    database,
    getQueue,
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
    schedule,
    send,
    updateQueue,
  };
};
