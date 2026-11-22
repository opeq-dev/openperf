import { getClickhouseConfig } from "@openperf/server/clickhouse";
import { createDatabase } from "@openperf/server/postgres";
import { createObjectStorage } from "@openperf/server/storage";
import { InvalidArgumentError, program } from "commander";
import { sift } from "radashi";

import { readEnvironment } from "./environment";
import {
  type SeedPlatform,
  seedPlatforms,
  type SeedProgress,
  type SeedSignal,
  seedSignals,
} from "./libs";
import { QuotaAwareClickhouseConnection } from "./libs/quota-aware-clickhouse-connection";
import { seedOrganization } from "./seed-organization";

const dayArgument = (value: string): number => {
  const days = Number(value);

  if (!Number.isInteger(days) || days < 1 || days > 365) {
    throw new InvalidArgumentError("days must be an integer between 1 and 365");
  }

  return days;
};

const volumeArgument = (value: string): number => {
  const volume = Number(value);

  if (!Number.isFinite(volume) || volume < 0.1 || volume > 10) {
    throw new InvalidArgumentError("volume must be between 0.1 and 10");
  }

  return volume;
};

const formatProgress = (progress: SeedProgress): string => {
  switch (progress.type) {
    case "batch": {
      return `Batch ${progress.batch}/${progress.batches} (${progress.from.toISOString()} – ${progress.to.toISOString()}): +${progress.spans} spans, +${progress.errors} errors, +${progress.logs} logs`;
    }
    case "estimate": {
      return `Estimated ~${progress.rows} rows; this run will take a while`;
    }
    case "reset": {
      return `Resetting telemetry of ${progress.projects} project(s)`;
    }
    default: {
      const exhaustive: never = progress;
      return exhaustive;
    }
  }
};

const isSeedSignal = (value: string): value is SeedSignal =>
  seedSignals.some((signal) => signal === value);

const isSeedPlatform = (value: string): value is SeedPlatform =>
  seedPlatforms.some((platform) => platform === value);

const onlyArgument = (value: string): SeedSignal[] => {
  const requested = sift(value.split(",").map((part) => part.trim()));
  const unknown = requested.filter((part) => !isSeedSignal(part));

  if (unknown.length > 0) {
    throw new InvalidArgumentError(`unknown signal(s): ${unknown.join(", ")}`);
  }

  return requested.filter((part): part is SeedSignal => isSeedSignal(part));
};

const platformArgument = (value: string): SeedPlatform => {
  if (!isSeedPlatform(value)) {
    throw new InvalidArgumentError(`platform must be one of: ${seedPlatforms.join(", ")}`);
  }

  return value;
};

program
  .name("seed")
  .description(
    [
      "Fill an organization with realistic demo telemetry: server and browser traces,",
      "web vitals, logs and error groups with triage.",
      "",
      "Each demo service writes to its own project, found by its slug: web, api, orders,",
      "payments, inventory and worker. Missing projects are created.",
      "",
      "Pass --platform server or --platform browser to seed one side of the wire.",
      "",
      "A window longer than the 180-day ClickHouse retention is still seeded, but rows past",
      "the TTL are merged away over time.",
    ].join("\n"),
  )
  .requiredOption("--organization <id|slug>", "id or slug of the organization to fill")
  .option("--days <n>", "days of history, counting back from now", dayArgument, 14)
  .option("--volume <mult>", "multiplier on every daily rate", volumeArgument, 1)
  .option("--seed <text>", "generator seed, for reproducible runs", "openperf")
  .option("--only <signals>", `subset to seed: ${seedSignals.join(", ")}`, onlyArgument, [])
  .option(
    "--platform <platform>",
    `side of the wire to seed: ${seedPlatforms.join(", ")}`,
    platformArgument,
    "all",
  )
  .option("--reset", "delete the telemetry of the demo projects before seeding", false)
  .parse();

const options = program.opts<{
  days: number;
  only: SeedSignal[];
  organization: string;
  platform: SeedPlatform;
  reset: boolean;
  seed: string;
  volume: number;
}>();

const bootstrap = async (): Promise<void> => {
  const environment = readEnvironment();
  const storage = createObjectStorage(environment);

  if (!storage) {
    console.warn("STORAGE_S3_BUCKET is not set: no source maps, browser stacks stay minified");
  }

  const { client, database } = createDatabase({
    url: environment.DATABASE_URL,
    maxConnections: 2,
  });
  const connection = new QuotaAwareClickhouseConnection(getClickhouseConfig(environment));

  try {
    const summary = await seedOrganization({
      connection,
      database,
      organization: options.organization,
      days: options.days,
      volume: options.volume,
      seed: options.seed,
      only: new Set(options.only),
      platform: options.platform,
      reset: options.reset,
      storage,
      onProgress: (progress) => console.info(formatProgress(progress)),
    });

    console.log(
      `Seeded ${summary.projects} project(s) of ${summary.organizationName} over ${summary.days} day(s), platform ${summary.platform}:`,
    );

    console.log(`  spans:  ${summary.spans}`);
    console.log(`  logs:   ${summary.logs}`);
    console.log(`  errors: ${summary.errors} across ${summary.groups} group(s)`);
    console.log(`  releases: ${summary.releases}, source maps: ${summary.sourceMaps}`);

    console.log(
      `  triage: ${summary.resolved} resolved, ${summary.ignored} ignored${summary.regressed ? ", 1 regressed" : ""}`,
    );
  } finally {
    await connection.close();
    await client.close();
  }
};

await bootstrap();
