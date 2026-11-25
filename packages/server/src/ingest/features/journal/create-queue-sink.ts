import { appendBatch, IngestQueueFullError, type QueueRedis } from "../queue";
import type { LaneSink } from "./types";

interface CreateQueueSinkParams {
  memoryLimitRatio: number;
  queueLimit: number;
  redis: QueueRedis;
  table: string;
}

export const createQueueSink = ({
  redis,
  table,
  queueLimit,
  memoryLimitRatio,
}: CreateQueueSinkParams): LaneSink => ({
  isRejection: () => false,
  write: async ({ frames, token }) => {
    const code = await appendBatch({
      redis,
      queueLimit,
      memoryLimitRatio,
      token,
      items: frames.map((frame) => ({
        table,
        entry: `{"enqueuedAt":${frame.enqueuedAt},"rows":[${Buffer.from(frame.payload).toString().trimEnd().replaceAll("\n", ",")}]}`,
      })),
    });

    if (code !== 0) {
      throw new IngestQueueFullError();
    }
  },
});
