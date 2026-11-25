import { mkdir, unlink, writeFile } from "node:fs/promises";
import { join } from "node:path";

import { sum } from "radashi";

import { logger } from "../../../platform/logging";
import { collectBatch } from "./collect-batch";
import { DEAD_DIRECTORY } from "./constants";
import { createBatchToken } from "./create-batch-token";
import { getSegmentPath } from "./get-segment-path";
import { listEntries } from "./list-entries";
import { listSegments } from "./list-segments";
import { readCursor } from "./read-cursor";
import type { RecentKeys } from "./recent-keys";
import { Scratch } from "./scratch";
import type { Cursor, ExporterConfig, Frame, LaneSink, Position, SinkFrame } from "./types";
import { writeCursor } from "./write-cursor";

const log = logger.child({ module: "ingest-exporter" });

interface FailParams {
  end: Position;
  error: unknown;
  frames: readonly Frame[];
}

interface LandParams {
  end: Position;
  frames: readonly Frame[];
  fresh: readonly Frame[];
}

interface LaneExporterParams {
  config: ExporterConfig;
  directory: string;
  recent?: RecentKeys | undefined;
  sink: LaneSink;
  table: string;
}

export class LaneExporter {
  private readonly now: () => number;
  private readonly controller = new AbortController();
  private readonly input: Scratch;
  private cursor: Cursor | undefined;
  private pruned = false;
  private dead: number | undefined;
  private frameLimit = Infinity;
  private outages = 0;
  private rejections = 0;
  private rejectedSince: number | undefined;
  private landedSinceRejection = false;
  private resumeAt = 0;
  private running = false;
  private loop: Promise<void> | undefined;
  private wake: (() => void) | undefined;

  constructor(private readonly params: LaneExporterParams) {
    this.now = params.config.now ?? (() => Date.now());
    this.input = new Scratch(params.config.maxBytes);
  }

  private sleep(ms: number) {
    const { promise, resolve } = Promise.withResolvers<void>();
    const timer = setTimeout(resolve, ms);

    this.wake = () => {
      clearTimeout(timer);
      resolve();
    };

    return promise;
  }

  private async save(cursor: Cursor) {
    const prune = !this.pruned || cursor.segment > (this.cursor?.segment ?? 0);

    await writeCursor(this.params.directory, cursor);

    if (prune) {
      const obsolete = (await listSegments(this.params.directory)).filter(
        (segment) => segment < cursor.segment,
      );

      await Promise.all(
        obsolete.map((segment) => unlink(getSegmentPath(this.params.directory, segment))),
      );
      this.pruned = true;
    }

    this.cursor = cursor;
  }

  private async wait(cursor: Cursor, ms: number) {
    this.resumeAt = this.now() + ms;
    await this.save({ ...cursor, pausedSince: cursor.pausedSince ?? this.now() });
  }

  private async bury(origin: Position, frames: readonly Frame[]) {
    const directory = join(this.params.directory, DEAD_DIRECTORY);

    await mkdir(directory, { recursive: true });
    await Promise.all(
      frames.map((frame, index) =>
        writeFile(
          join(directory, `${origin.segment}-${origin.offset}-${index}.frame`),
          Buffer.concat([frame.header, frame.payload]),
        ),
      ),
    );

    this.dead = (this.dead ?? 0) + frames.length;

    return sum(frames, (frame) => frame.rows);
  }

  private async fail(cursor: Cursor, { end, error, frames }: FailParams) {
    const { config, sink, table } = this.params;

    if (!sink.isRejection(error)) {
      this.outages += 1;

      if (cursor.pausedSince === undefined) {
        log.error({ table, err: error }, "Export paused: delivery failed");
      }

      await this.wait(
        cursor,
        Math.min(config.outageBackoffMs * 2 ** (this.outages - 1), config.outageMaxBackoffMs),
      );

      return false;
    }

    this.rejectedSince ??= this.now();

    if (frames.length > 1) {
      this.frameLimit = Math.ceil(frames.length / 2);
      await this.save({ ...cursor, pending: undefined });

      return true;
    }

    if (cursor.skip) {
      this.rejections += 1;
      log.error({ table, err: error }, "Rows keep being rejected");

      await this.wait(
        { ...cursor, pending: undefined, skip: undefined },
        Math.min(config.retryBackoffMs * 2 ** (this.rejections - 1), config.retryMaxBackoffMs),
      );

      return false;
    }

    if (
      (this.landedSinceRejection || this.now() - this.rejectedSince >= config.deadLetterAfterMs) &&
      (this.dead ?? 0) < config.deadLetterLimit
    ) {
      log.error({ table, err: error }, "Dead-lettered rows");

      await this.save({
        ...cursor,
        ...end,
        pending: undefined,
        pausedSince: undefined,
        dropped: cursor.dropped + (await this.bury(cursor, await this.readRange(cursor, end))),
      });

      return true;
    }

    this.frameLimit = 1;
    await this.save({ ...cursor, pending: undefined, skip: end });

    return true;
  }

  private async run() {
    while (this.running) {
      try {
        if (!(await this.exportOnce())) {
          await this.sleep(this.params.config.idleMs);
        }
      } catch (error) {
        log.error({ table: this.params.table, err: error }, "Export pass failed");
        await this.sleep(this.params.config.idleMs);
      }
    }
  }

  private async advance(cursor: Cursor, end: Position) {
    const start = cursor.skip ?? cursor;
    const moved = end.segment !== start.segment || end.offset !== start.offset;

    this.input.release();

    if (moved || cursor.pending) {
      await this.save({ ...cursor, ...(cursor.skip ? { skip: end } : end), pending: undefined });
    }

    return moved;
  }

  private pickFresh(frames: readonly Frame[]) {
    const { recent } = this.params;

    if (!recent || frames.every((frame) => frame.keyHigh === 0 && frame.keyLow === 0)) {
      return frames;
    }

    const seen = new Set<string>();

    return frames.filter((frame) => {
      if (frame.keyHigh === 0 && frame.keyLow === 0) {
        return true;
      }

      const key = `${frame.keyHigh}:${frame.keyLow}`;
      const duplicate = recent.has(frame.keyHigh, frame.keyLow) || seen.has(key);

      seen.add(key);

      return !duplicate;
    });
  }

  private pack(frames: readonly Frame[]) {
    const body = this.input.join(frames.map((frame) => frame.payload));
    let offset = 0;

    return {
      body,
      frames: frames.map(({ enqueuedAt, keyHigh, keyLow, rows, payload }): SinkFrame => {
        offset += payload.byteLength;

        return {
          enqueuedAt,
          keyHigh,
          keyLow,
          rows,
          payload: body.subarray(offset - payload.byteLength, offset),
        };
      }),
    };
  }

  private async readRange(from: Position, until: Position) {
    const { frames } = await collectBatch({
      from,
      until,
      directory: this.params.directory,
      allocate: (length) => Buffer.allocUnsafe(length),
      maxBytes: Infinity,
      maxFrames: Infinity,
    });

    return frames;
  }

  private async land(cursor: Cursor, { end, fresh, frames }: LandParams) {
    const { recent, table } = this.params;

    if (recent) {
      fresh.forEach((frame) => recent.add(frame.keyHigh, frame.keyLow));
    }

    if (cursor.pausedSince !== undefined) {
      log.info({ table, pausedMs: this.now() - cursor.pausedSince }, "Export resumed");
    }

    if (this.frameLimit !== Infinity) {
      this.landedSinceRejection = true;
      this.frameLimit = frames.length < this.frameLimit ? Infinity : this.frameLimit * 2;
    }

    if (this.frameLimit === Infinity) {
      this.rejectedSince = undefined;
      this.landedSinceRejection = false;
    }

    this.outages = 0;
    this.rejections = 0;

    const buried = cursor.skip
      ? await this.bury(cursor, await this.readRange(cursor, cursor.skip))
      : 0;

    await this.save({
      ...cursor,
      ...end,
      pending: undefined,
      pausedSince: undefined,
      skip: undefined,
      dropped: cursor.dropped + buried,
      written: cursor.written + sum(fresh, (frame) => frame.rows),
      writtenBytes: cursor.writtenBytes + sum(fresh, (frame) => frame.payload.byteLength),
    });
  }

  start() {
    this.running = true;
    this.loop = this.run();
  }

  async stop() {
    this.running = false;
    this.controller.abort();
    this.wake?.();
    await this.loop;
  }

  async exportOnce(): Promise<boolean> {
    const { config, directory, sink, table } = this.params;

    this.cursor ??= await readCursor(directory);
    this.dead ??= (await listEntries(join(directory, DEAD_DIRECTORY))).length;

    const cursor = this.cursor;

    if (this.now() < this.resumeAt) {
      return false;
    }

    this.input.reset();

    const batch = await collectBatch({
      directory,
      allocate: (length) => this.input.take(length),
      from: cursor.skip ?? cursor,
      until: cursor.pending,
      maxBytes: config.maxBytes,
      maxFrames: this.frameLimit,
    });
    const [oldest] = batch.frames;

    if (batch.discarded > 0) {
      log.error({ table, bytes: batch.discarded }, "Skipped an unreadable journal tail");
    }

    if (!oldest) {
      return this.advance(cursor, batch.end);
    }

    if (
      !cursor.pending &&
      !batch.full &&
      this.frameLimit === Infinity &&
      this.now() - oldest.enqueuedAt < config.lingerMs
    ) {
      return false;
    }

    if (!cursor.pending) {
      await this.save({ ...cursor, pending: batch.end });
    }

    const fresh = this.pickFresh(batch.frames);
    const token = createBatchToken(table, batch.frames);

    try {
      if (fresh.length > 0) {
        await sink.write({ ...this.pack(fresh), token, signal: this.controller.signal });
      }
    } catch (error) {
      return (
        !this.controller.signal.aborted &&
        this.fail({ ...cursor, pending: batch.end }, { ...batch, error })
      );
    }

    await this.land(cursor, { ...batch, fresh });

    return true;
  }
}
