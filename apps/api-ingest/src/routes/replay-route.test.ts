import { IngestQueueFullError } from "@openperf/server/ingest";
import { MalformedReplayError, ReplayTooLargeError } from "@openperf/server/replays";
import { inboundFilters } from "@openperf/shared";
import { describe, expect, it, vi } from "vite-plus/test";

import { replayRoute, type ReplayRouteDeps } from "./replay-route";

const storage = { write: () => Promise.resolve(0) };

const createDeps = (overrides: Partial<ReplayRouteDeps> = {}): ReplayRouteDeps => ({
  ingest: {
    ingestReplay: vi.fn<ReplayRouteDeps["ingest"]["ingestReplay"]>(() => Promise.resolve()),
  },
  ipLimiter: { consume: () => Promise.resolve(null) },
  isTrustedProxy: () => false,
  limiter: { consume: () => Promise.resolve(null) },
  maxBodyBytes: 1024,
  replayLimiter: {
    consume: vi.fn<ReplayRouteDeps["replayLimiter"]["consume"]>(() => Promise.resolve(null)),
  },
  resolveKey: () => {
    return Promise.resolve({
      projectId: "project",
      allowedOrigins: [],
      filteredQueryParams: ["invite"],
      inboundFilters: [...inboundFilters],
    });
  },
  storage,
  ...overrides,
});

const send = (deps: ReplayRouteDeps, init: RequestInit = {}) => {
  return replayRoute(deps)(
    new Request("http://localhost/v1/replays", {
      method: "POST",
      body: "segment",
      headers: { origin: "https://shop.test", "user-agent": "browser" },
      ...init,
    }),
    { requestIP: () => ({ address: "10.0.0.1", family: "IPv4", port: 1 }) },
  );
};

const failingWith = (error: unknown) => {
  return createDeps({ ingest: { ingestReplay: () => Promise.reject(error) } });
};

describe("replay route", () => {
  it("should hand the segment to ingest and answer 204 to the browser origin", async () => {
    const deps = createDeps();
    const response = await send(deps);

    expect(response.status).toBe(204);
    expect(response.headers.get("access-control-allow-origin")).toBe("https://shop.test");
    expect(deps.replayLimiter.consume).toHaveBeenCalledWith("project", 7);
    expect(deps.ingest.ingestReplay).toHaveBeenCalledWith({
      body: new TextEncoder().encode("segment"),
      context: { clientAddress: "10.0.0.1", userAgent: "browser" },
      filteredQueryParams: ["invite"],
      projectId: "project",
      storage,
    });
  });

  it("should answer 404 without reading the segment when object storage is not configured", async () => {
    const deps = createDeps({ storage: null });
    const response = await send(deps);

    expect(response.status).toBe(404);
    expect(response.headers.get("access-control-allow-origin")).toBe("https://shop.test");
    expect(deps.ingest.ingestReplay).not.toHaveBeenCalled();
  });

  it("should answer 401 without charging the replay quota when the key is unknown", async () => {
    const deps = createDeps({ resolveKey: () => Promise.resolve(null) });

    expect((await send(deps)).status).toBe(401);
    expect(deps.replayLimiter.consume).not.toHaveBeenCalled();
    expect(deps.ingest.ingestReplay).not.toHaveBeenCalled();
  });

  it("should reject a project over its replay byte quota until the window resets", async () => {
    const deps = createDeps({ replayLimiter: { consume: () => Promise.resolve(12_300) } });
    const response = await send(deps);

    expect(response.status).toBe(429);
    expect(response.headers.get("retry-after")).toBe("13");
    expect(deps.ingest.ingestReplay).not.toHaveBeenCalled();
  });

  it("should accept and drop a segment from a web crawler", async () => {
    const deps = createDeps();
    const response = await send(deps, {
      headers: {
        origin: "https://shop.test",
        "user-agent": "Mozilla/5.0 (compatible; Googlebot/2.1)",
      },
    });

    expect(response.status).toBe(204);
    expect(deps.ingest.ingestReplay).not.toHaveBeenCalled();
  });

  it.each([
    { error: new MalformedReplayError("Replay segment has no header line"), status: 400 },
    { error: new ReplayTooLargeError(1024), status: 413 },
    { error: new IngestQueueFullError(), status: 429 },
    { error: new Error("storage is down"), status: 500 },
  ])("should answer $status when ingest fails with $error.name", async ({ error, status }) => {
    expect((await send(failingWith(error))).status).toBe(status);
  });

  it("should answer 413 when the segment exceeds the body limit", async () => {
    const deps = createDeps({ maxBodyBytes: 3 });

    expect((await send(deps)).status).toBe(413);
    expect(deps.ingest.ingestReplay).not.toHaveBeenCalled();
  });
});
