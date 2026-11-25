import { describe, expect, it } from "bun:test";
import { mkdir, mkdtemp, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { DEAD_DIRECTORY } from "./constants";
import { getSegmentPath } from "./get-segment-path";
import { readJournalStats } from "./read-journal-stats";
import { readPendingBytes } from "./read-pending-bytes";
import { writeCursor } from "./write-cursor";

describe("readPendingBytes", () => {
  it("should match pendingBytes across writers and tables while ignoring dead and unknown lanes", async () => {
    const directory = await mkdtemp(join(tmpdir(), "openperf-pending-"));
    const logs = join(directory, "0", "logs");
    const spans = join(directory, "1", "spans");
    const ignored = join(directory, "0", "other");

    await Promise.all([
      mkdir(join(logs, DEAD_DIRECTORY), { recursive: true }),
      mkdir(spans, { recursive: true }),
      mkdir(ignored, { recursive: true }),
    ]);

    await Promise.all([
      writeFile(getSegmentPath(logs, 1), Buffer.alloc(100)),
      writeFile(getSegmentPath(logs, 2), Buffer.alloc(250)),
      writeFile(join(logs, DEAD_DIRECTORY, "1-0-0.frame"), Buffer.alloc(999)),
      writeCursor(logs, { segment: 1, offset: 40, written: 1, writtenBytes: 40, dropped: 0 }),
      writeFile(getSegmentPath(spans, 3), Buffer.alloc(120)),
      writeFile(getSegmentPath(ignored, 1), Buffer.alloc(500)),
    ]);

    const expected = (await readJournalStats({ directory, tables: ["logs", "spans"] }))
      .pendingBytes;

    expect(expected).toBe(100 - 40 + 250 + 120);
    expect(await readPendingBytes({ directory, tables: ["logs", "spans"] })).toBe(expected);
  });

  it("should return zero when the journal directory has no segments yet", async () => {
    const directory = await mkdtemp(join(tmpdir(), "openperf-pending-empty-"));
    const emptyLane = join(directory, "0", "logs");
    await mkdir(emptyLane, { recursive: true });

    expect(await readPendingBytes({ directory, tables: ["logs", "spans"] })).toBe(0);
  });

  it("should treat a segment that vanished before stat as zero bytes", async () => {
    const directory = await mkdtemp(join(tmpdir(), "openperf-pending-vanished-"));
    const lane = join(directory, "0", "logs");
    await mkdir(lane, { recursive: true });
    await symlink(join(lane, "missing"), getSegmentPath(lane, 1));

    expect(await readPendingBytes({ directory, tables: ["logs"] })).toBe(0);
    expect((await readJournalStats({ directory, tables: ["logs"] })).pendingBytes).toBe(0);
  });
});
