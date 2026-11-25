import { join } from "node:path";

import { logger } from "../../../platform/logging";
import { acquireLock } from "./acquire-lock";
import { LANE_DISCOVERY_MS } from "./constants";
import { LaneExporter } from "./lane-exporter";
import { listEntries } from "./list-entries";
import { RecentKeys } from "./recent-keys";
import type { ExporterConfig, LaneSink } from "./types";

const log = logger.child({ module: "ingest-exporter" });

interface JournalExporterParams {
  config: ExporterConfig;
  deduplicated?: ReadonlySet<string> | undefined;
  directory: string;
  idempotencyWindowMs: number;
  sinks: ReadonlyMap<string, LaneSink>;
}

export class JournalExporter {
  private readonly lanes = new Map<string, LaneExporter>();
  private readonly recent: ReadonlyMap<string, RecentKeys>;
  private timer: ReturnType<typeof setInterval> | undefined;
  private release: (() => Promise<void>) | undefined;
  private scanning: Promise<void> | undefined;

  constructor(private readonly params: JournalExporterParams) {
    this.recent = new Map(
      [...params.sinks.keys()]
        .filter((table) => !params.deduplicated || params.deduplicated.has(table))
        .map((table) => [
          table,
          new RecentKeys({ windowMs: params.idempotencyWindowMs, now: params.config.now }),
        ]),
    );
  }

  private async discover() {
    this.release ??= await acquireLock(this.params.directory);

    const writers = await listEntries(this.params.directory);
    const tables = await Promise.all(
      writers.map(async (writer) => ({
        writer,
        tables: await listEntries(join(this.params.directory, writer)),
      })),
    );

    tables.forEach(({ writer, tables: found }) => {
      found.forEach((table) => {
        const directory = join(this.params.directory, writer, table);
        const sink = this.params.sinks.get(table);

        if (!sink || this.lanes.has(directory) || !this.timer) {
          return;
        }

        const lane = new LaneExporter({
          directory,
          table,
          sink,
          recent: this.recent.get(table),
          config: this.params.config,
        });

        this.lanes.set(directory, lane);
        lane.start();
      });
    });
  }

  private scan() {
    this.scanning ??= this.discover()
      .catch((error: unknown) => log.error({ err: error }, "Journal scan failed"))
      .finally(() => {
        this.scanning = undefined;
      });
  }

  start() {
    this.timer ??= setInterval(() => this.scan(), LANE_DISCOVERY_MS);
    this.scan();
  }

  async stop() {
    clearInterval(this.timer);
    this.timer = undefined;
    await this.scanning;
    await Promise.all([...this.lanes.values()].map((lane) => lane.stop()));
    this.lanes.clear();
    await this.release?.();
    this.release = undefined;
  }
}
