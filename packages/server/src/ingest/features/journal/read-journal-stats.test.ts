import { describe, expect, it } from "bun:test";

import { readJournalStats } from "./read-journal-stats";
import { createTestLane } from "./testing";
import { writeCursor } from "./write-cursor";

const readStats = (lane: Awaited<ReturnType<typeof createTestLane>>, now: number) =>
  readJournalStats({ now, directory: lane.root, tables: ["logs"] });

describe("readJournalStats", () => {
  it("should report the bytes not exported yet and the age of the oldest of them", async () => {
    const lane = await createTestLane();
    await lane.append(["1"]);
    const first = await lane.read();
    await lane.append(["2"]);
    const [frame] = first.frames;
    expect(await readStats(lane, (frame?.enqueuedAt ?? 0) + 250)).toMatchObject({
      pendingBytes: (await lane.read()).bytes,
      lagMs: 250,
    });
    await writeCursor(lane.directory, {
      ...first.end,
      dropped: 1,
      written: 2,
      writtenBytes: 3,
      pausedSince: 100,
    });
    expect(await readStats(lane, 400)).toEqual({
      pendingBytes: (await lane.read(first.end)).bytes,
      lagMs: 0,
      pausedMs: 300,
      dead: 0,
      deadBytes: 0,
      dropped: 1,
      written: 2,
      writtenBytes: 3,
    });
  });

  it("should report an empty journal before anything is written", async () => {
    const lane = await createTestLane();
    expect(await readStats(lane, 1000)).toMatchObject({ pendingBytes: 0, lagMs: 0, pausedMs: 0 });
  });
});
