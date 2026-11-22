import { expect, onTestFinished, test } from "vite-plus/test";

import { flush } from "../../../core";
import { initServer } from "../../../server";
import type { BunServer, ServeOptions } from "../../types";
import { getBun } from "../runtime";
import { BunServeInstrumentation } from "./bun-serve-instrumentation";

const REQUESTS = 200;

const headers = {
  accept: "application/json",
  "accept-encoding": "gzip, deflate, br",
  "accept-language": "en-US,en;q=0.9",
  authorization: "Bearer eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ1c2VyLTQyIn0.c2lnbmF0dXJl",
  "cache-control": "no-cache",
  cookie: "session=4f2a9c1e7b3d4a6f8e0c2b5d7a9f1c3e; theme=dark",
  origin: "https://app.test",
  referer: "https://app.test/orders",
  traceparent: "00-0af7651916cd43dd8448eb211c80319c-b7ad6b7169203331-01",
  "user-agent":
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15",
  "x-request-id": "01KA0000000000000000000000",
};

const paths = Array.from({ length: REQUESTS }, (_, index) => `/orders/${index}?expand=items`);

const serve = (options: ServeOptions): BunServer => {
  const server = getBun().serve({ port: 0, ...options });
  onTestFinished(() => server.stop(true));
  return server;
};

const countOkResponses = async (server: BunServer) => {
  let ok = 0;

  for (const path of paths) {
    const response = await fetch(new URL(path, server.url), { headers });
    await response.text();
    ok += Number(response.status === 200);
  }

  return ok;
};

test("should serve 200 sequential requests", async ({ bench }) => {
  let exportRequests = 0;
  let ok = 0;
  const plain = serve({ fetch: () => new Response("ok") });
  const collector = serve({
    fetch: () => {
      exportRequests += 1;
      return new Response();
    },
  });
  const instrumentations = initServer({
    env: {},
    instrumentations: () => [new BunServeInstrumentation()],
    options: { dsn: `http://opf_bench@${collector.url.host}/ingest` },
  });
  onTestFinished(() => instrumentations?.forEach((instrumentation) => instrumentation.disable()));
  const instrumented = serve({ fetch: () => new Response("ok") });

  await bench.compare(
    bench("plain", async () => {
      ok += await countOkResponses(plain);
    }),
    bench("instrumented", async () => {
      ok += await countOkResponses(instrumented);
    }),
  );
  await flush();

  expect(ok % REQUESTS).toBe(0);
  expect(ok).toBeGreaterThan(0);
  expect(exportRequests).toBeGreaterThan(0);
});
