import { describe, expect, it } from "bun:test";
import { writeFile } from "node:fs/promises";
import { join } from "node:path";

import {
  IngestProjectQuotaError,
  IngestQueueFullError,
  IngestQueueUnavailableError,
  IngestRequestTooLargeError,
} from "../queue";
import { JournalWriter } from "./journal-writer";
import { listSegments } from "./list-segments";
import { createTestLane } from "./testing";

describe("JournalWriter", () => {
  it("should keep the rows of every acknowledged request in order", async () => {
    const lane = await createTestLane();
    await Promise.all([lane.append(["1", "2"]), lane.append(["3"])]);
    await lane.append(["4"]);
    expect((await lane.read()).ids).toEqual(["1", "2", "3", "4"]);
  });

  it("should record the queue time, the row count and the request key of a frame", async () => {
    const lane = await createTestLane();
    const queuedAfter = Date.now();
    await lane.append(["1", "2"], new Uint8Array([1, 0, 0, 0, 2, 0, 0, 0]));
    const [frame] = (await lane.read()).frames;
    expect(frame).toMatchObject({ rows: 2, keyHigh: 1, keyLow: 2 });
    expect(frame?.enqueuedAt).toBeGreaterThanOrEqual(queuedAfter);
  });

  it("should write nothing for a request without rows", async () => {
    const lane = await createTestLane();
    await lane.append([]);
    expect(await listSegments(lane.directory)).toEqual([]);
  });

  it("should refuse a request whose rows are larger than the limit", async () => {
    const lane = await createTestLane({ requestMaxBytes: 60 });
    await expect(lane.append(["1", "2", "3"])).rejects.toBeInstanceOf(IngestRequestTooLargeError);
    expect(await listSegments(lane.directory)).toEqual([]);
  });

  it("should refuse rows of a table that is not registered", async () => {
    const lane = await createTestLane();
    await expect(
      lane.writer.append({
        projectId: "p1",
        batches: [{ table: "spans", count: 1, write: (_, emit) => emit({ id: "1" }) }],
      }),
    ).rejects.toThrow("Table spans is not registered");
  });

  it("should answer that the queue is full once the backlog reaches the limit", async () => {
    const lane = await createTestLane({ backlog: 1000, maxBytes: 1000 });
    await lane.append(["1"]);
    await expect(lane.append(["2"])).rejects.toBeInstanceOf(IngestQueueFullError);
  });

  it("should refuse a project over its quota and say when to retry", async () => {
    const lane = await createTestLane({ quota: () => 4200 });
    const refusal = await lane.append(["1"]).catch((error: unknown) => error);
    expect(refusal).toBeInstanceOf(IngestProjectQuotaError);
    expect(refusal).toMatchObject({ retryAfterMs: 4200 });
  });

  it("should keep a refused request out of the journal while the requests around it land", async () => {
    const charged: number[] = [];
    const lane = await createTestLane({
      quota: (_, amount) => (charged.push(amount) === 2 ? 4200 : null),
    });
    const results = await Promise.allSettled([
      lane.append(["1"]),
      lane.append(["2", "3"]),
      lane.append(["4"]),
    ]);
    expect(results.map((result) => result.status)).toEqual(["fulfilled", "rejected", "fulfilled"]);
    expect((await lane.read()).ids).toEqual(["1", "4"]);
  });

  it("should keep rows that outgrow the write buffer and rows of many bytes per character", async () => {
    const lane = await createTestLane({ requestMaxBytes: 10_000_000, maxBytes: 10_000_000 });
    const ids = ["日本語😀", "x".repeat(200_000), "after"];
    await lane.append(ids);
    await lane.append(["next"]);
    expect((await lane.read()).ids).toEqual([...ids, "next"]);
  });

  it("should charge the quota of the project with the bytes of its rows", async () => {
    const charged: [string, number][] = [];
    const lane = await createTestLane({
      quota: (key, amount) => {
        charged.push([key, amount]);
        return null;
      },
    });
    await lane.append(["1"]);
    expect(charged).toEqual([["p1", (await lane.read()).bytes]]);
  });

  it("should start a new segment once the current one is full", async () => {
    const lane = await createTestLane({ segmentBytes: 1 });
    await lane.append(["1"]);
    await lane.append(["2"]);
    expect(await listSegments(lane.directory)).toHaveLength(2);
    expect((await lane.read()).ids).toEqual(["1", "2"]);
  });

  it("should start a new segment after a restart", async () => {
    const lane = await createTestLane();
    await lane.append(["1"]);
    await lane.writer.close();
    const { writer, logs } = lane.open();
    await writer.append({ projectId: "p1", batches: [logs.batch([{ id: "2" }])] });
    expect(await listSegments(lane.directory)).toHaveLength(2);
    expect((await lane.read()).ids).toEqual(["1", "2"]);
  });

  it("should fail the request when the journal cannot be written", async () => {
    const lane = await createTestLane();
    const blocked = join(lane.root, "file");
    await writeFile(blocked, "");
    const writer = new JournalWriter({
      directory: blocked,
      maxBytes: 1000,
      requestMaxBytes: 1000,
      segmentBytes: 1000,
      readBacklog: () => Promise.resolve(0),
      quota: { consume: () => null },
    });
    const logs = writer.register("logs", (row: { id: string }) => row);
    await expect(
      writer.append({ projectId: "p1", batches: [logs.batch([{ id: "1" }])] }),
    ).rejects.toBeInstanceOf(IngestQueueUnavailableError);
  });

  it("should roll back earlier frames in the same append when serialization throws", async () => {
    const lane = await createTestLane();
    const bad = lane.writer.register("bad", (row: { value: unknown }) => row);
    await lane.append(["ok"]);
    await expect(
      lane.writer.append({
        projectId: "p1",
        batches: [bad.batch([{ value: 1n }])],
      }),
    ).rejects.toThrow();
    expect((await lane.read()).ids).toEqual(["ok"]);
  });
});
