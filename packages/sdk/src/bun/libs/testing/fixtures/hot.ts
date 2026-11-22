import { readFileSync, writeFileSync } from "node:fs";

import { getBun } from "../../runtime";

const state = globalThis as { reloads?: number } & typeof globalThis;
const bun = getBun();
const server = bun.serve({ fetch: () => new Response("app"), port: 0 });
server.reload({ routes: { "/hot": () => new Response("hot") } });
state.reloads = (state.reloads ?? 0) + 1;

if (state.reloads < 3) {
  writeFileSync(bun.main, readFileSync(bun.main));
}

if (state.reloads === 3) {
  await fetch(new URL("/hot", server.url));
  process.kill(process.pid, "SIGTERM");
}
