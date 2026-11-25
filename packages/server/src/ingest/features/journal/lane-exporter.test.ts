import { describe, expect, it } from "bun:test";
import { join } from "node:path";

import { z } from "zod";

import { DEAD_DIRECTORY } from "./constants";
import { LaneExporter } from "./lane-exporter";
import { listEntries } from "./list-entries";
import { listSegments } from "./list-segments";
import { readCursor } from "./read-cursor";
import { RecentKeys } from "./recent-keys";
import { createTestLane } from "./testing";
import type { ExporterConfig } from "./types";

class Rejection extends Error {}

const readIds = (body: Uint8Array) =>
  Buffer.from(body)
    .toString()
    .trimEnd()
    .split("\n")
    .map((line) => z.object({ id: z.string() }).parse(JSON.parse(line)).id);

const createExport = async (config: Partial<ExporterConfig> = {}) => {
  const lane = await createTestLane();
  const clock = { now: Date.now() + 1000 };
  const writes: { ids: string[]; token: string }[] = [];
  const attempts: { ids: string[]; token: string }[] = [];
  const framed: string[][][] = [];
  const sink = { fails: undefined as Error | undefined, rejects: [] as string[] };
  const recent = new RecentKeys({ windowMs: 60_000 });

  const restart = () =>
    new LaneExporter({
      recent,
      directory: lane.directory,
      table: "logs",
      config: {
        maxBytes: 1_000_000,
        lingerMs: 500,
        idleMs: 1,
        outageBackoffMs: 1000,
        outageMaxBackoffMs: 30_000,
        retryBackoffMs: 5000,
        retryMaxBackoffMs: 300_000,
        deadLetterAfterMs: 86_400_000,
        deadLetterLimit: 100,
        now: () => clock.now,
        ...config,
      },
      sink: {
        isRejection: (error) => error instanceof Rejection,
        write: ({ body, frames, token }) => {
          const ids = readIds(body);

          framed.push(frames.map((frame) => readIds(frame.payload)));

          attempts.push({ ids, token });

          if (sink.fails) {
            return Promise.reject(sink.fails);
          }

          if (ids.some((id) => sink.rejects.includes(id))) {
            return Promise.reject(new Rejection("rejected"));
          }

          writes.push({ ids, token });

          return Promise.resolve();
        },
      },
    });

  const exporter = restart();

  return {
    ...lane,
    attempts,
    clock,
    framed,
    exporter,
    restart,
    sink,
    writes,
    exportAll: async () => {
      while (await exporter.exportOnce()) {
        await Bun.sleep(0);
      }
    },
  };
};

describe("LaneExporter", () => {
  it("should hold fresh rows until the linger time passes and then export them in one batch", async () => {
    const lane = await createExport();
    await lane.append(["1"]);
    await lane.append(["2"]);
    lane.clock.now = Date.now();
    expect(await lane.exporter.exportOnce()).toBe(false);
    lane.clock.now += 600;
    expect(await lane.exporter.exportOnce()).toBe(true);
    expect(lane.writes.map((write) => write.ids)).toEqual([["1", "2"]]);
    expect(await readCursor(lane.directory)).toMatchObject({ written: 2, dropped: 0 });
  });

  it("should hand the sink the rows of each request apart and all of them as one body", async () => {
    const lane = await createExport();
    await lane.append(["1", "2"]);
    await lane.append(["3"]);
    await lane.append(["4", "5"]);
    lane.clock.now += 600;
    expect(await lane.exporter.exportOnce()).toBe(true);
    expect(lane.writes.map((write) => write.ids)).toEqual([["1", "2", "3", "4", "5"]]);
    expect(lane.framed).toEqual([[["1", "2"], ["3"], ["4", "5"]]]);
  });

  it("should export a full batch without waiting for the linger time", async () => {
    const lane = await createExport({ maxBytes: 1 });
    await lane.append(["1"]);
    lane.clock.now = Date.now();
    expect(await lane.exporter.exportOnce()).toBe(true);
  });

  it("should send a batch again with the same token after a failed delivery", async () => {
    const lane = await createExport();
    await lane.append(["1"]);
    lane.sink.fails = new Error("connection reset");
    expect(await lane.exporter.exportOnce()).toBe(false);
    expect((await readCursor(lane.directory)).pausedSince).toBe(lane.clock.now);
    lane.sink.fails = undefined;
    await lane.append(["2"]);
    expect(await lane.exporter.exportOnce()).toBe(false);
    lane.clock.now += 1000;
    await lane.exportAll();
    expect(lane.writes.map((write) => write.ids)).toEqual([["1"], ["2"]]);
    expect((await readCursor(lane.directory)).pausedSince).toBeUndefined();
  });

  it("should replay the range it was sending with the same token after a restart", async () => {
    const lane = await createExport();
    await lane.append(["1"]);
    lane.sink.fails = new Error("connection reset");
    await lane.exporter.exportOnce();
    lane.sink.fails = undefined;
    await lane.append(["2"]);
    const restarted = lane.restart();
    expect(await restarted.exportOnce()).toBe(true);
    expect(await restarted.exportOnce()).toBe(true);
    expect(lane.writes.map((write) => write.ids)).toEqual([["1"], ["2"]]);
    expect(lane.writes[0]).toEqual(lane.attempts[0] ?? { ids: [], token: "" });
  });

  it("should wait longer after every failed delivery in a row", async () => {
    const lane = await createExport();
    await lane.append(["1"]);
    lane.sink.fails = new Error("connection reset");
    await lane.exporter.exportOnce();
    lane.clock.now += 1000;
    await lane.exporter.exportOnce();
    lane.sink.fails = undefined;
    lane.clock.now += 1999;
    expect(await lane.exporter.exportOnce()).toBe(false);
    lane.clock.now += 1;
    expect(await lane.exporter.exportOnce()).toBe(true);
  });

  it("should export a request once when its key was already exported", async () => {
    const lane = await createExport();
    const key = new Uint8Array([7, 0, 0, 0, 9, 0, 0, 0]);
    await lane.append(["1"], key);
    await lane.append(["2"], key);
    await lane.exportAll();
    await lane.append(["3"], key);
    await lane.append(["4"]);
    await lane.exportAll();
    expect(lane.writes.map((write) => write.ids)).toEqual([["1"], ["4"]]);
    expect(await readCursor(lane.directory)).toMatchObject({ written: 2 });
  });

  it.each([
    { name: "in the middle", ids: ["1", "2", "bad", "4", "5"], kept: ["1", "2", "4", "5"] },
    { name: "at the head", ids: ["bad", "2", "3"], kept: ["2", "3"] },
    { name: "at the end", ids: ["1", "2", "bad"], kept: ["1", "2"] },
  ])("should dead-letter only a rejected request $name of a batch", async ({ ids, kept }) => {
    const lane = await createExport();
    lane.sink.rejects = ["bad"];
    await Promise.all(ids.map((id) => lane.append([id])));
    await lane.exportAll();
    await lane.append(["later"]);
    await lane.exportAll();
    expect(lane.writes.flatMap((write) => write.ids)).toEqual([...kept, "later"]);
    expect(await listEntries(join(lane.directory, DEAD_DIRECTORY))).toHaveLength(1);
    expect(await readCursor(lane.directory)).toMatchObject({
      written: kept.length + 1,
      dropped: 1,
    });
  });

  it("should keep every row while all of them are rejected and export them once the cause is fixed", async () => {
    const lane = await createExport();
    lane.sink.rejects = ["1", "2", "3"];
    await Promise.all(["1", "2", "3"].map((id) => lane.append([id])));
    await lane.exportAll();
    lane.clock.now += 5000;
    await lane.exportAll();
    expect(await listEntries(join(lane.directory, DEAD_DIRECTORY))).toEqual([]);
    expect((await readCursor(lane.directory)).pausedSince).toBeDefined();
    lane.sink.rejects = [];
    lane.clock.now += 10_000;
    await lane.exportAll();
    expect(lane.writes.flatMap((write) => write.ids)).toEqual(["1", "2", "3"]);
    expect(await readCursor(lane.directory)).toMatchObject({ written: 3, dropped: 0 });
  });

  it("should dead-letter rows that stay rejected past the dead letter time", async () => {
    const lane = await createExport({ deadLetterAfterMs: 60_000 });
    lane.sink.rejects = ["1", "2"];
    await Promise.all(["1", "2"].map((id) => lane.append([id])));
    await lane.exportAll();
    lane.clock.now += 60_000;
    await lane.exportAll();
    expect(await listEntries(join(lane.directory, DEAD_DIRECTORY))).toHaveLength(2);
    expect(await readCursor(lane.directory)).toMatchObject({ written: 0, dropped: 2 });
  });

  it("should keep rejected rows queued once the dead letters are full", async () => {
    const lane = await createExport({ deadLetterAfterMs: 0, deadLetterLimit: 1 });
    lane.sink.rejects = ["1", "2"];
    await Promise.all(["1", "2"].map((id) => lane.append([id])));
    await lane.exportAll();
    expect(await listEntries(join(lane.directory, DEAD_DIRECTORY))).toHaveLength(1);
    expect(await readCursor(lane.directory)).toMatchObject({ dropped: 1 });
  });

  it("should delete the segments it has exported", async () => {
    const lane = await createExport();
    await lane.append(["1"]);
    await lane.writer.close();
    const { writer, logs } = lane.open();
    await writer.append({ projectId: "p1", batches: [logs.batch([{ id: "2" }])] });
    expect(await listSegments(lane.directory)).toHaveLength(2);
    await lane.exportAll();
    expect(await listSegments(lane.directory)).toHaveLength(1);
    expect(lane.writes.flatMap((write) => write.ids)).toEqual(["1", "2"]);
  });

  it("should advance past a sealed corrupt segment and recover from unexpected export pass failures", async () => {
    const lane = await createExport();
    await lane.append(["1"]);
    await lane.exportAll();
    await lane.writer.close();
    await Bun.write(join(lane.directory, "000000000002.seg"), "corrupt-tail");
    await Bun.write(join(lane.directory, "000000000003.seg"), "");
    expect(await lane.exporter.exportOnce()).toBe(true);
    expect((await readCursor(lane.directory)).segment).toBe(3);

    const broken = await createExport({ idleMs: 5 });
    await Bun.write(join(broken.directory, "cursor.json"), "{invalid");
    broken.exporter.start();
    await Bun.sleep(20);
    await broken.exporter.stop();
  });
});
