import { buildLogs } from "./build-logs";
import { buildTraces } from "./build-traces";
import { clientConfigSchema } from "./client-config-schema";
import type { ClientResult } from "./client-result-schema";

const config = clientConfigSchema.parse(JSON.parse(Bun.argv[2] ?? "{}"));
const baseNanos = BigInt(Date.now()) * 1_000_000n;
const build = config.signal === "traces" ? buildTraces : buildLogs;
const result: ClientResult = { ok: 0, failed: 0, firstError: "", bytes: 0, latencies: [] };
let sent = 0;

const send = async () => {
  const body = build({ batch: config.batch, seed: config.index * 10_000_000 + sent, baseNanos });
  const started = performance.now();

  sent += 1;
  result.bytes = body.byteLength;

  try {
    const response = await fetch(new URL(`/v1/${config.signal}`, config.url), {
      method: "POST",
      body: new Uint8Array(body),
      headers: {
        authorization: `Bearer ${config.key}`,
        "content-type": "application/x-protobuf",
      },
    });

    await response.arrayBuffer();

    if (response.ok) {
      result.ok += 1;
    } else {
      result.failed += 1;
      result.firstError ||= String(response.status);
    }
  } catch (error) {
    result.failed += 1;
    result.firstError ||= String(error);
  }

  result.latencies.push(performance.now() - started);
};

const deadline = performance.now() + config.seconds * 1000;

await Promise.all(
  Array.from({ length: config.concurrency }, async () => {
    while (performance.now() < deadline) {
      await send();
    }
  }),
);

console.log(
  JSON.stringify({
    ...result,
    latencies: result.latencies.toSorted((a, b) => a - b).filter((_, index) => index % 20 === 0),
  }),
);
