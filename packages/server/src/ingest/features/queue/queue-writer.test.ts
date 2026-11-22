import { describe, expect, it, vi } from "vite-plus/test";

import { decodeEntry } from "./decode-entry";
import { IngestProjectQuotaError } from "./ingest-project-quota-error";
import { IngestQueueFullError } from "./ingest-queue-full-error";
import { IngestQueueUnavailableError } from "./ingest-queue-unavailable-error";
import { IngestRequestTooLargeError } from "./ingest-request-too-large-error";
import { QueueWriter } from "./queue-writer";

const rows = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, index) => ({ id: String(from + index) }));

const serialize = (row: { id: string }) => ({ id: row.id });

const writerOver = ({ reply = [0, 0], requestMaxBytes = 1_000_000 } = {}) => {
  const send = vi.fn<(command: string, args: readonly string[]) => Promise<unknown>>(() =>
    Promise.resolve(reply),
  );
  const writer = new QueueWriter({
    redis: { send },
    queueLimit: 10,
    requestMaxBytes,
    memoryLimitRatio: 0.8,
    projectQuotaBytes: 1_000_000,
  });
  writer.register("logs", serialize);
  writer.register("spans", serialize);
  return { send, writer };
};

const appendLogs = (writer: QueueWriter, logs: ReturnType<typeof rows>) =>
  writer.append({ projectId: "p1", batches: [{ table: "logs", rows: logs }] });

describe("QueueWriter", () => {
  it("should queue an entry with its serialized rows and queue time when appending a table batch", async () => {
    const { send, writer } = writerOver();
    const events = writer.register("events", (row: { projectId: string }) => ({
      project_id: row.projectId,
    }));
    const queuedAfter = Date.now();
    await writer.append({ projectId: "p1", batches: [events.batch([{ projectId: "p1" }])] });
    const entry = decodeEntry(String(send.mock.lastCall?.[1].at(-1)));
    expect(entry.rows).toEqual([{ project_id: "p1" }]);
    expect(entry.enqueuedAt).toBeGreaterThanOrEqual(queuedAfter);
    expect(send.mock.lastCall?.[1]).toContain("ingest:quota:p1");
  });

  it("should append to several tables in one atomic call", async () => {
    const { send, writer } = writerOver();
    await writer.append({
      projectId: "p1",
      batches: [
        { table: "logs", rows: rows(1, 2) },
        { table: "spans", rows: rows(3, 3) },
      ],
    });
    expect(send).toHaveBeenCalledOnce();
    expect(send.mock.lastCall?.[1]).toEqual(
      expect.arrayContaining(["ingest:queue:logs", "ingest:queue:spans"]),
    );
  });

  it("should refuse a request whose rows are larger than the limit across its tables", async () => {
    const { send, writer } = writerOver({ requestMaxBytes: 30 });
    await expect(
      writer.append({
        projectId: "p1",
        batches: [
          { table: "logs", rows: rows(1, 2) },
          { table: "spans", rows: rows(3, 4) },
        ],
      }),
    ).rejects.toBeInstanceOf(IngestRequestTooLargeError);
    expect(send).not.toHaveBeenCalled();
  });

  it("should accept a request whose rows are exactly at the limit", async () => {
    const { send, writer } = writerOver({ requestMaxBytes: 20 });
    await appendLogs(writer, rows(1, 2));
    expect(send).toHaveBeenCalledOnce();
  });

  it("should skip an empty append without touching Redis", async () => {
    const { send, writer } = writerOver();
    await appendLogs(writer, []);
    expect(send).not.toHaveBeenCalled();
  });

  it.each([
    ["a queue in the batch is full", [1, 0]],
    ["Redis would pass its memory limit", [-1, 0]],
  ])("should reject an append as a full queue when %s", async (_case, reply) => {
    const { writer } = writerOver({ reply });
    await expect(appendLogs(writer, rows(1, 1))).rejects.toBeInstanceOf(IngestQueueFullError);
  });

  it("should reject an append with the time left in the window once the project used its quota", async () => {
    const { writer } = writerOver({ reply: [-2, 41_200] });
    await expect(appendLogs(writer, rows(1, 1))).rejects.toEqual(
      new IngestProjectQuotaError(41_200),
    );
  });

  it("should report a full queue when Redis runs out of memory", async () => {
    const { send, writer } = writerOver();
    send.mockRejectedValue(new Error("OOM command not allowed when used memory > 'maxmemory'"));
    await expect(appendLogs(writer, rows(1, 1))).rejects.toBeInstanceOf(IngestQueueFullError);
  });

  it("should report an unavailable queue when Redis fails otherwise", async () => {
    const { send, writer } = writerOver();
    const cause = new Error("Connection closed");
    send.mockRejectedValue(cause);
    await expect(appendLogs(writer, rows(1, 1))).rejects.toEqual(
      new IngestQueueUnavailableError({ cause }),
    );
  });

  it("should reject an append to an unregistered table", async () => {
    await expect(
      writerOver().writer.append({
        projectId: "p1",
        batches: [{ table: "unknown", rows: rows(1, 1) }],
      }),
    ).rejects.toThrow("is not registered");
  });
});

describe("decodeEntry", () => {
  it.each([
    "not json",
    JSON.stringify({ enqueuedAt: "1", rows: [] }),
    JSON.stringify({ rows: [] }),
  ])("should reject a malformed entry %s", (raw) => {
    expect(() => decodeEntry(raw)).toThrow(new TypeError("Malformed queue entry"));
  });
});
