import { describe, expect, it } from "bun:test";

import { IngestQueueFullError } from "../queue";
import { createQueueSink } from "./create-queue-sink";

describe("createQueueSink", () => {
  it("should throw IngestQueueFullError when Redis reports the queue is full", async () => {
    const sink = createQueueSink({
      redis: { send: () => Promise.resolve(1) },
      table: "error_intake",
      queueLimit: 10,
      memoryLimitRatio: 0.8,
    });

    await expect(
      sink.write({
        body: new Uint8Array(),
        frames: [
          {
            enqueuedAt: 1,
            keyHigh: 0,
            keyLow: 0,
            payload: Buffer.from('{"id":"1"}\n'),
            rows: 1,
          },
        ],
        signal: new AbortController().signal,
        token: "token",
      }),
    ).rejects.toBeInstanceOf(IngestQueueFullError);
  });
});
