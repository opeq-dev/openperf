import { onTestFinished } from "bun:test";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { z } from "zod";

import { collectBatch } from "../collect-batch";
import { JournalWriter } from "../journal-writer";

interface CreateTestLaneParams {
  backlog?: number;
  maxBytes?: number;
  quota?: (key: string, amount: number) => null | number;
  requestMaxBytes?: number;
  segmentBytes?: number;
}

export const createTestLane = async (params: CreateTestLaneParams = {}) => {
  const root = await mkdtemp(join(tmpdir(), "openperf-journal-"));
  const directory = join(root, "0", "logs");
  const writers: JournalWriter[] = [];

  onTestFinished(async () => {
    await Promise.all(writers.map((opened) => opened.close()));
    await rm(root, { recursive: true });
  });

  const open = () => {
    const writer = new JournalWriter({
      directory: join(root, "0"),
      maxBytes: params.maxBytes ?? 1_000_000,
      requestMaxBytes: params.requestMaxBytes ?? 1_000_000,
      segmentBytes: params.segmentBytes ?? 1_000_000,
      readBacklog: () => Promise.resolve(params.backlog ?? 0),
      quota: { consume: params.quota ?? (() => null) },
    });

    const logs = writer.register("logs", (row: { id: string }) => row);
    writers.push(writer);

    return { writer, logs };
  };

  const { writer, logs } = open();

  return {
    directory,
    root,
    open,
    writer,
    append: (ids: readonly string[], key?: Uint8Array) =>
      writer.append({
        key,
        projectId: "p1",
        batches: [logs.batch(ids.map((id) => ({ id })))],
      }),
    read: async (from = { segment: 0, offset: 0 }) => {
      const batch = await collectBatch({
        directory,
        from,
        allocate: (length) => Buffer.alloc(length),
        maxBytes: Infinity,
        maxFrames: Infinity,
      });

      return {
        ...batch,
        ids: batch.frames.flatMap((frame) =>
          Buffer.from(frame.payload)
            .toString()
            .trimEnd()
            .split("\n")
            .map((line) => z.object({ id: z.string() }).parse(JSON.parse(line)).id),
        ),
      };
    },
  };
};
