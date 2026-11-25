import { parseArgs } from "node:util";

import { sum } from "radashi";
import { z } from "zod";

import type { ClientConfig } from "./client-config-schema";
import { clientResultSchema } from "./client-result-schema";
import { readJournal } from "./read-journal";

const { values } = parseArgs({
  args: Bun.argv.slice(2),
  options: {
    url: { type: "string", default: "http://localhost:4100" },
    key: { type: "string" },
    signal: { type: "string", default: "logs" },
    batch: { type: "string", default: "100" },
    clients: { type: "string", default: "4" },
    concurrency: { type: "string", default: "32" },
    seconds: { type: "string", default: "30" },
  },
});

const options = z
  .object({
    url: z.url(),
    key: z.string().min(1),
    signal: z.enum(["logs", "traces"]),
    batch: z.coerce.number().int().min(1),
    clients: z.coerce.number().int().min(1),
    concurrency: z.coerce.number().int().min(1),
    seconds: z.coerce.number().min(1),
  })
  .parse(values);

const before = await readJournal(options.url);
const started = performance.now();

const results = await Promise.all(
  Array.from({ length: options.clients }, async (_, index) => {
    const config: ClientConfig = { ...options, index: index + 1 };
    const client = Bun.spawn(
      [process.execPath, new URL("client.ts", import.meta.url).pathname, JSON.stringify(config)],
      { stdout: "pipe", stderr: "inherit" },
    );

    return clientResultSchema.parse(JSON.parse(await new Response(client.stdout).text()));
  }),
);

const seconds = (performance.now() - started) / 1000;
const ok = sum(results, (result) => result.ok);
const failed = sum(results, (result) => result.failed);
const latencies = results.flatMap((result) => result.latencies).toSorted((a, b) => a - b);
const percentile = (share: number) =>
  latencies[Math.min(latencies.length - 1, Math.floor(latencies.length * share))] ?? 0;

const drainStarted = performance.now();
let journal = await readJournal(options.url);

while (journal.pendingBytes > 0 && performance.now() - drainStarted < 60_000) {
  await Bun.sleep(100);
  journal = await readJournal(options.url);
}

console.table({
  "requests per second": Math.round(ok / seconds),
  "rows per second": Math.round((ok * options.batch) / seconds),
  "p50 ms": Number(percentile(0.5).toFixed(1)),
  "p99 ms": Number(percentile(0.99).toFixed(1)),
  "failed requests": failed,
  "first failure": results.find((result) => result.firstError)?.firstError ?? "",
  "body bytes": results[0]?.bytes ?? 0,
  "rows exported": journal.written - before.written,
  "rows accepted": ok * options.batch,
  "bytes left in the journal": journal.pendingBytes,
  "seconds to export the rest": Number(((performance.now() - drainStarted) / 1000).toFixed(2)),
});
