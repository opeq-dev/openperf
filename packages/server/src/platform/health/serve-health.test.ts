import { afterAll, describe, expect, it } from "bun:test";

import { serveHealth } from "./serve-health";

const server = serveHealth({
  port: 0,
  healthz: () => Promise.resolve(Response.json({ status: "ok" })),
});

afterAll(async () => {
  await server.stop(true);
});

describe("serveHealth", () => {
  it.each([
    { path: "/healthz", status: 200 },
    { path: "/health/live", status: 200 },
    { path: "/metrics", status: 404 },
  ])("should answer $status on $path", async ({ path, status }) => {
    expect((await fetch(new URL(path, server.url))).status).toBe(status);
  });
});
