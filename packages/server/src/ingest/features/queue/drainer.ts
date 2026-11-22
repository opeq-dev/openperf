import { getErrorMessage, sum, tryit } from "radashi";

import {
  type ClickhouseConnection,
  insertWithRetry,
  isTransientInsertError,
  type Row,
  TableShape,
} from "../../../platform/clickhouse";
import { logger } from "../../../platform/logging";
import { decodeEntry } from "./decode-entry";
import { DurableQueue } from "./durable-queue";
import type { QueueBatch } from "./queue-batch-schema";
import { readRedisMemory } from "./read-redis-memory";
import type { QueueRedis } from "./types";

const log = logger.child({ module: "ingest-drainer" });

export interface DrainerConfig {
  batchMaxBytes: number;
  batchMaxEntries: number;
  deadLetterAfterMs: number;
  deadLetterLimit: number;
  deadLetterMemoryRatio: number;
  idleMs: number;
  leaseMs?: number;
  now?: (() => number) | undefined;
  outageBackoffMs: number;
  outageMaxBackoffMs: number;
  prepareTimeoutMs?: number;
  renewMs?: number;
  retryBackoffMs: number;
  retryMaxBackoffMs: number;
  shutdownMs?: number;
}

export interface PreparedRows {
  rows: readonly Row[];
  table: string;
}

interface DeliverParams {
  batch: QueueBatch;
  signal: AbortSignal;
  table: string;
}

interface DrainerStats {
  dead: number;
  deadBytes: number;
  deadFull: boolean;
  dropped: number;
  inFlight: number;
  lagMs: number;
  memoryMaxBytes: number;
  memoryUsedBytes: number;
  pausedMs: number;
  pauses: number;
  pending: number;
  prepareTimeouts: number;
  retry: number;
  written: number;
  writtenBytes: number;
}

interface FailureParams {
  batch: QueueBatch;
  error: unknown;
  rows: number;
  table: string;
}

interface Outage {
  failures: number;
  resumeAt: number;
  since: number;
}

interface PrepareParams {
  rows: Row[];
  signal: AbortSignal;
  table: string;
}

interface WriteParams extends DeliverParams {
  prepared: readonly PreparedRows[];
}

export class Drainer {
  private readonly shape: TableShape;
  private readonly queue: DurableQueue;
  private readonly now: () => number;
  private readonly counters = {
    written: 0,
    writtenBytes: 0,
    dropped: 0,
    pauses: 0,
    prepareTimeouts: 0,
  };
  private readonly active = new Set<AbortController>();
  private running = false;
  private stopping = false;
  private passes = 0;
  private readonly outages = new Map<string, Outage>();
  private readonly landedAt = new Map<string, number>();
  private wake: (() => void) | undefined;
  private loop: Promise<void> | undefined;

  constructor(
    private readonly params: {
      config: DrainerConfig;
      connection: Pick<ClickhouseConnection, "columnNames" | "insert">;
      insertAttempts: number;
      insertRetryBaseMs: number;
      prepare?: (rows: Row[], signal: AbortSignal) => Promise<readonly PreparedRows[]>;
      redis: QueueRedis;
      tables: readonly string[];
    },
  ) {
    this.shape = new TableShape(params.connection);
    this.now = params.config.now ?? (() => Date.now());

    this.queue = new DurableQueue({
      redis: params.redis,
      now: this.now,
      leaseMs: params.config.leaseMs ?? 60_000,
      deadLetterLimit: params.config.deadLetterLimit,
      deadLetterMemoryRatio: params.config.deadLetterMemoryRatio,
    });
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

  private async inspectMemory() {
    const [error, memory] = await tryit(readRedisMemory)(this.params.redis);

    if (error) {
      log.error({ err: error }, "Reading the memory of the state Redis failed");
      return;
    }

    if (memory.policy !== "noeviction") {
      log.error(
        { policy: memory.policy },
        "The state Redis evicts keys when it is full, so queued telemetry can be lost: set maxmemory-policy noeviction",
      );
    }

    if (memory.maxBytes === 0) {
      log.warn(
        "The state Redis has no maxmemory, so intake cannot stop before the host runs out of memory",
      );
    }
  }

  private async run() {
    await this.inspectMemory();

    while (this.running) {
      try {
        if (!(await this.drainOnce())) {
          await this.sleep(this.getIdleMs());
        }
      } catch (error) {
        log.error({ err: error }, "Drain pass failed");
        await this.sleep(this.params.config.idleMs);
      }
    }
  }

  private getIdleMs() {
    const resumeAts = [...this.outages.values()].map((outage) => outage.resumeAt);

    return resumeAts.length > 0 && resumeAts.length === this.params.tables.length
      ? Math.max(this.params.config.idleMs, Math.min(...resumeAts) - this.now())
      : this.params.config.idleMs;
  }

  private pause(table: string, error: unknown) {
    const now = this.now();
    const outage = this.outages.get(table);
    const failures = (outage?.failures ?? 0) + 1;

    const backoffMs = Math.min(
      this.params.config.outageBackoffMs * 2 ** (failures - 1),
      this.params.config.outageMaxBackoffMs,
    );

    if (!outage) {
      this.counters.pauses += 1;
      log.error({ table, err: error }, "Draining paused: delivery failed");
    }

    this.outages.set(table, { failures, since: outage?.since ?? now, resumeAt: now + backoffMs });

    return backoffMs;
  }

  private resume(table: string) {
    const outage = this.outages.get(table);

    if (outage) {
      log.info({ table, pausedMs: this.now() - outage.since }, "Draining resumed");
      this.outages.delete(table);
    }
  }

  private async release({ table, batch, error, rows }: FailureParams) {
    if (batch.failedAt !== undefined && (this.landedAt.get(table) ?? 0) > batch.failedAt) {
      await this.reject({ table, batch, error, rows });
      return;
    }

    await this.queue.settle({
      table,
      batch,
      operation: "release",
      retryAt: this.now() + 2 * this.pause(table, error),
    });
  }

  private prepare({ rows, signal, table }: PrepareParams): Promise<readonly PreparedRows[]> {
    if (!this.params.prepare) {
      return Promise.resolve([{ table, rows }]);
    }

    const bounded =
      this.params.config.prepareTimeoutMs === undefined
        ? signal
        : AbortSignal.any([signal, AbortSignal.timeout(this.params.config.prepareTimeoutMs)]);

    const { promise: aborted, reject } = Promise.withResolvers<never>();
    bounded.addEventListener("abort", () => reject(bounded.reason), { once: true });

    return Promise.race([this.params.prepare(rows, bounded), aborted]);
  }

  private async write({ table, batch, prepared, signal }: WriteParams): Promise<boolean> {
    const targets = prepared.filter(
      (target) => target.rows.length > 0 && !batch.landed.includes(target.table),
    );

    for (const [index, target] of targets.entries()) {
      const columns = await this.shape.columnsFor(target.table, target.rows);
      signal.throwIfAborted();

      await insertWithRetry({
        connection: this.params.connection,
        batch: {
          table: target.table,
          columns,
          rows: target.rows,
          deduplicationToken: `${batch.id}:${target.table}`,
        },
        policy: {
          attempts: this.params.insertAttempts,
          baseDelayMs: this.params.insertRetryBaseMs,
        },
        signal,
      });

      if (
        index < targets.length - 1 &&
        !(await this.queue.progress({ table, batch, landed: target.table }))
      ) {
        return false;
      }
    }

    return true;
  }

  private async reject({ table, batch, rows, error }: FailureParams) {
    const now = this.now();

    const expired =
      batch.firstRejectedAt !== undefined &&
      now - batch.firstRejectedAt >= this.params.config.deadLetterAfterMs;

    const dead = expired
      ? await this.queue.settle({
          table,
          batch,
          operation: "dead",
          error: getErrorMessage(error).slice(0, 1000),
        })
      : undefined;

    if (dead === "settled") {
      this.counters.dropped += rows;
      log.error({ rows, table, err: error }, "Dead-lettered rows");
    }

    if (dead === "settled" || dead === "lost") {
      return;
    }

    log.error(
      { rows, table, err: error },
      dead === "full"
        ? "Dead letter list is full; keeping rows for retry"
        : "ClickHouse rejected rows",
    );

    await this.queue.settle({
      table,
      batch,
      operation: "reject",
      retryAt:
        now +
        (dead === "full"
          ? this.params.config.retryMaxBackoffMs
          : Math.min(
              this.params.config.retryBackoffMs * 2 ** batch.rejections,
              this.params.config.retryMaxBackoffMs,
            )),
    });
  }

  private async deliver({ table, batch, signal }: DeliverParams) {
    const malformed: string[] = [];

    const rows = batch.entries.flatMap((raw) => {
      try {
        return decodeEntry(raw).rows;
      } catch (error) {
        log.error({ table, err: error }, "Malformed queue entry");
        malformed.push(raw);
        return [];
      }
    });

    const [prepareError, prepared] = await tryit(() => this.prepare({ rows, signal, table }))();

    if (signal.aborted) {
      return;
    }

    if (prepareError instanceof DOMException && prepareError.name === "TimeoutError") {
      this.counters.prepareTimeouts += 1;
    }

    if (prepareError !== undefined) {
      await this.release({
        table,
        batch,
        error: prepareError,
        rows: rows.length + malformed.length,
      });
      return;
    }

    const [error, kept] = await tryit(() => this.write({ table, batch, prepared, signal }))();

    if (signal.aborted || kept === false) {
      return;
    }

    if (error === undefined) {
      this.resume(table);
      this.landedAt.set(table, this.now());

      if ((await this.queue.settle({ table, batch, operation: "ack", malformed })) === "settled") {
        this.counters.written += rows.length;
        this.counters.writtenBytes += sum(
          batch.entries.filter((entry) => !malformed.includes(entry)),
          (entry) => Buffer.byteLength(entry),
        );
        this.counters.dropped += malformed.length;
      }

      return;
    }

    const failure = { table, batch, error, rows: rows.length + malformed.length };

    await (isTransientInsertError(error) ? this.release(failure) : this.reject(failure));
  }

  private async processBatch(table: string, batch: QueueBatch) {
    const controller = new AbortController();
    this.active.add(controller);
    let renewing = false;

    const renew = async () => {
      renewing = true;

      try {
        if (!(await this.queue.renew(table, batch))) {
          controller.abort();
        }
      } catch (error) {
        log.error({ table, err: error }, "Queue lease renewal failed");
        controller.abort();
      } finally {
        renewing = false;
      }
    };

    const heartbeat = setInterval(() => {
      if (!renewing && !controller.signal.aborted) {
        void renew();
      }
    }, this.params.config.renewMs ?? 10_000);

    controller.signal.addEventListener("abort", () => clearInterval(heartbeat), { once: true });

    try {
      await this.deliver({ table, batch, signal: controller.signal });
    } finally {
      clearInterval(heartbeat);
      this.active.delete(controller);
    }
  }

  start() {
    if (this.running) {
      return;
    }

    this.stopping = false;
    this.running = true;
    this.loop = this.run();
  }

  async stop() {
    this.stopping = true;
    this.running = false;
    this.wake?.();
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      await Promise.race([
        this.loop,
        new Promise<void>((resolve) => {
          timer = setTimeout(() => {
            this.active.forEach((controller) => controller.abort());
            resolve();
          }, this.params.config.shutdownMs ?? 30_000);
        }),
      ]);
    } finally {
      clearTimeout(timer);
    }
  }

  async drainOnce(): Promise<boolean> {
    if (this.params.tables.length === 0) {
      return false;
    }

    const now = this.now();
    const start = this.passes++ % this.params.tables.length;

    const order = [
      ...this.params.tables.slice(start),
      ...this.params.tables.slice(0, start),
    ].filter((table) => (this.outages.get(table)?.resumeAt ?? 0) <= now);

    for (const table of order) {
      const batch = await this.queue.claim({
        table,
        maxEntries: this.params.config.batchMaxEntries,
        maxBytes: this.params.config.batchMaxBytes,
      });

      if (batch) {
        if (this.stopping) {
          return true;
        }

        await this.processBatch(table, batch);
        return true;
      }
    }

    return false;
  }

  async stats(): Promise<DrainerStats> {
    const [stats, memory] = await Promise.all([
      Promise.all(this.params.tables.map((table) => this.queue.stats(table))),
      readRedisMemory(this.params.redis),
    ]);

    const now = this.now();
    const deadMaxBytes = memory.maxBytes * this.params.config.deadLetterMemoryRatio;

    return {
      pending: sum(stats, (stat) => stat.pending),
      retry: sum(stats, (stat) => stat.retry),
      dead: sum(stats, (stat) => stat.dead),
      inFlight: sum(stats, (stat) => stat.inFlight),
      deadBytes: sum(stats, (stat) => stat.deadBytes),
      deadFull: stats.some(
        (stat) =>
          stat.dead >= this.params.config.deadLetterLimit ||
          (deadMaxBytes > 0 && stat.deadBytes >= deadMaxBytes),
      ),
      memoryUsedBytes: memory.usedBytes,
      memoryMaxBytes: memory.maxBytes,
      lagMs: now - Math.min(now, ...stats.map((stat) => stat.oldestEnqueuedAt ?? now)),
      pausedMs: Math.max(0, ...[...this.outages.values()].map((outage) => now - outage.since)),
      ...this.counters,
    };
  }
}
