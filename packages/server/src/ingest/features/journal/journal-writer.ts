import { type FileHandle, mkdir, open } from "node:fs/promises";
import { join } from "node:path";

import { sum, tryit } from "radashi";

import {
  IngestProjectQuotaError,
  IngestQueueFullError,
  IngestQueueUnavailableError,
  IngestRequestTooLargeError,
} from "../queue";
import { acquireLock } from "./acquire-lock";
import { BACKLOG_REFRESH_MS, FRAME_BUFFER_IDLE_BYTES, FRAME_HEADER_BYTES } from "./constants";
import { FrameBuffer } from "./frame-buffer";
import { getSegmentPath } from "./get-segment-path";
import { listSegments } from "./list-segments";
import { readCursor } from "./read-cursor";

export interface AppendParams {
  batches: readonly TableBatch[];
  key?: Uint8Array | undefined;
  projectId: string;
}

export interface TableHandle<Row> {
  batch(rows: readonly Row[]): TableBatch;
  readonly table: string;
}

interface JournalWriterParams {
  directory: string;
  maxBytes: number;
  quota: { consume(key: string, amount: number): null | number };
  readBacklog: () => Promise<number>;
  requestMaxBytes: number;
  segmentBytes: number;
}

interface Lane {
  directory: string;
  handle?: FileHandle | undefined;
  pending: FrameBuffer;
  segment?: number;
  size: number;
  spare: FrameBuffer;
}

interface TableBatch {
  readonly count: number;
  readonly table: string;
  write(projectId: string, emit: (row: Record<string, unknown>) => void): void;
}

interface Waiter {
  reject: (error: unknown) => void;
  resolve: () => void;
}

export class JournalWriter {
  private readonly lanes = new Map<string, Lane>();
  private waiting: Waiter[] = [];
  private committing: Promise<void> | undefined;
  private backlog = 0;
  private backlogReadAt = 0;
  private refreshing = false;
  private lock: Promise<() => Promise<void>> | undefined;

  constructor(private readonly params: JournalWriterParams) {}

  private async refreshBacklog() {
    this.refreshing = true;
    this.backlogReadAt = Date.now();

    try {
      this.backlog = await this.params.readBacklog();
    } finally {
      this.refreshing = false;
    }
  }

  private async rotate(lane: Lane) {
    this.lock ??= acquireLock(this.params.directory).catch((error: unknown) => {
      this.lock = undefined;
      throw error;
    });

    await this.lock;
    await lane.handle?.close();
    await mkdir(lane.directory, { recursive: true });

    lane.segment =
      lane.segment === undefined
        ? Math.max(
            (await readCursor(lane.directory)).segment,
            ...(await listSegments(lane.directory)),
          ) + 1
        : lane.segment + 1;
    lane.handle = await open(getSegmentPath(lane.directory, lane.segment), "a");
    lane.size = 0;

    const directory = await open(lane.directory, "r");

    try {
      await directory.sync();
    } finally {
      await directory.close();
    }
  }

  private async flush(lane: Lane) {
    const frames = lane.pending;
    const data = frames.read();

    lane.pending = lane.spare;
    lane.spare = frames;

    try {
      if (!lane.handle || lane.size >= this.params.segmentBytes) {
        await this.rotate(lane);
      }

      const { handle } = lane;

      if (!handle) {
        throw new Error("Journal segment handle is unavailable");
      }

      for (let written = 0; written < data.byteLength;) {
        const { bytesWritten } = await handle.write(data, written);

        if (bytesWritten === 0) {
          throw new Error("Short write to journal segment");
        }

        written += bytesWritten;
      }

      lane.size += data.byteLength;
      await handle.datasync();
    } catch (error) {
      await tryit(async () => lane.handle?.close())();
      lane.handle = undefined;
      throw error;
    } finally {
      frames.clear();
    }
  }

  private async commit() {
    while (this.waiting.length > 0) {
      const round = this.waiting;

      this.waiting = [];

      const [error] = await tryit(() =>
        Promise.all(
          [...this.lanes.values()]
            .filter((lane) => lane.pending.size > 0)
            .map((lane) => this.flush(lane)),
        ),
      )();

      round.forEach((waiter) => {
        if (error === undefined) {
          waiter.resolve();
        } else {
          waiter.reject(new IngestQueueUnavailableError({ cause: error }));
        }
      });
    }

    this.lanes.forEach((lane) => {
      lane.pending.clear(FRAME_BUFFER_IDLE_BYTES);
      lane.spare.clear(FRAME_BUFFER_IDLE_BYTES);
    });

    this.committing = undefined;
  }

  private write({ batches, key, projectId }: AppendParams, enqueuedAt: number) {
    const targets = batches
      .filter((batch) => batch.count > 0)
      .map((batch) => {
        const lane = this.lanes.get(batch.table);

        if (!lane) {
          throw new Error(`Table ${batch.table} is not registered`);
        }

        return { lane, batch, size: lane.pending.size };
      });

    const revert = () =>
      targets.toReversed().forEach(({ lane, size }) => lane.pending.truncate(size));

    try {
      return {
        revert,
        bytes: sum(
          targets,
          ({ lane, batch }) =>
            lane.pending.write({
              count: batch.count,
              write: (emit) => batch.write(projectId, emit),
              key,
              enqueuedAt,
            }) + FRAME_HEADER_BYTES,
        ),
      };
    } catch (error) {
      revert();
      throw error;
    }
  }

  private admit(projectId: string, bytes: number) {
    if (bytes > this.params.requestMaxBytes) {
      throw new IngestRequestTooLargeError();
    }

    if (this.backlog + bytes > this.params.maxBytes) {
      throw new IngestQueueFullError();
    }

    const retryAfterMs = this.params.quota.consume(projectId, bytes);

    if (retryAfterMs !== null) {
      throw new IngestProjectQuotaError(retryAfterMs);
    }
  }

  register<Row>(
    table: string,
    serialize: (row: Row, projectId: string) => Record<string, unknown>,
  ): TableHandle<Row> {
    this.lanes.set(table, {
      directory: join(this.params.directory, table),
      pending: new FrameBuffer(),
      spare: new FrameBuffer(),
      size: 0,
    });

    return {
      table,
      batch: (rows) => ({
        table,
        count: rows.length,
        write: (projectId, emit) => {
          for (const row of rows) {
            emit(serialize(row, projectId));
          }
        },
      }),
    };
  }

  async append({ batches, key, projectId }: AppendParams): Promise<void> {
    const enqueuedAt = Date.now();
    const { bytes, revert } = this.write({ batches, key, projectId }, enqueuedAt);

    if (bytes === 0) {
      return;
    }

    if (!this.refreshing && enqueuedAt - this.backlogReadAt >= BACKLOG_REFRESH_MS) {
      void this.refreshBacklog().catch(() => undefined);
    }

    try {
      this.admit(projectId, bytes);
    } catch (error) {
      revert();
      throw error;
    }

    this.backlog += bytes;

    const committed = Promise.withResolvers<void>();

    this.waiting.push(committed);
    this.committing ??= this.commit();

    return committed.promise;
  }

  async close() {
    await this.committing;
    await Promise.all(
      [...this.lanes.values()].flatMap((lane) => (lane.handle ? [lane.handle.close()] : [])),
    );
    await (
      await this.lock?.catch(() => undefined)
    )?.();
    this.lock = undefined;
  }
}
