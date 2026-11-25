import { describe, expect, it } from "bun:test";
import { appendFile, truncate } from "node:fs/promises";

import { collectBatch } from "./collect-batch";
import { getSegmentPath } from "./get-segment-path";
import { listSegments } from "./list-segments";
import { createTestLane } from "./testing";

const restart = async (lane: Awaited<ReturnType<typeof createTestLane>>, ids: string[]) => {
  await lane.writer.close();
  const { writer, logs } = lane.open();
  await writer.append({ projectId: "p1", batches: [logs.batch(ids.map((id) => ({ id })))] });
};

describe("collectBatch", () => {
  it("should skip the torn tail of a sealed segment and read on", async () => {
    const lane = await createTestLane();
    await lane.append(["1"]);
    await appendFile(getSegmentPath(lane.directory, 1), "torn");
    await restart(lane, ["2"]);
    const batch = await lane.read();
    expect(batch.ids).toEqual(["1", "2"]);
    expect(batch.discarded).toBe(4);
  });

  it("should skip the rest of a sealed segment after a damaged frame", async () => {
    const lane = await createTestLane();
    await lane.append(["1"]);
    await lane.append(["2"]);
    const { size } = Bun.file(getSegmentPath(lane.directory, 1));
    await truncate(getSegmentPath(lane.directory, 1), size - 1);
    await appendFile(getSegmentPath(lane.directory, 1), "x");
    await restart(lane, ["3"]);
    expect((await lane.read()).ids).toEqual(["1", "3"]);
  });

  it("should wait for the rest of a frame at the end of the segment being written", async () => {
    const lane = await createTestLane();
    await lane.append(["1"]);
    const first = await lane.read();
    await lane.append(["2"]);
    const [segment = 0] = await listSegments(lane.directory);
    const { size } = Bun.file(getSegmentPath(lane.directory, segment));
    await truncate(getSegmentPath(lane.directory, segment), size - 1);
    const batch = await lane.read();
    expect(batch.ids).toEqual(["1"]);
    expect(batch.end).toEqual(first.end);
    expect(batch.discarded).toBe(0);
  });

  it("should move past a sealed segment that is fully read", async () => {
    const lane = await createTestLane();
    await lane.append(["1"]);
    await restart(lane, ["2"]);
    const [, second] = await listSegments(lane.directory);
    const first = await lane.read();
    expect(first.end.segment).toBe(second ?? 0);
    expect((await lane.read(first.end)).ids).toEqual([]);
  });

  it("should stop at a corrupt frame header and stop before an incomplete frame when the batch already has rows", async () => {
    const lane = await createTestLane();
    await lane.append(["1"]);
    await lane.append(["2"]);
    const first = await collectBatch({
      directory: lane.directory,
      allocate: (length) => Buffer.allocUnsafe(length),
      from: { segment: 0, offset: 0 },
      maxBytes: 55,
      maxFrames: Infinity,
    });
    expect(first.frames).toHaveLength(1);
    expect(first.full).toBe(true);

    const broken = await createTestLane();
    await broken.append(["1"]);
    await broken.writer.close();
    const path = getSegmentPath(broken.directory, 1);
    const bytes = new Uint8Array(await Bun.file(path).arrayBuffer());
    bytes[0] = (bytes[0] ?? 0) ^ 0xff;
    await Bun.write(path, bytes);
    const result = await broken.read();
    expect(result.ids).toEqual([]);
  });
});
