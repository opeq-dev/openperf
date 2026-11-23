import { describe, expect, it, vi } from "vite-plus/test";

import { MalformedReplayError } from "./malformed-replay-error";
import { ReplayTooLargeError } from "./replay-too-large-error";
import { storeReplaySegment } from "./store-replay-segment";

const NOW = Date.parse("2026-11-22T14:05:00.000Z");
const STARTED = Date.parse("2026-11-22T14:02:31.000Z");
const CHROME =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36";

const header = {
  activeMs: 1500,
  clicks: 2,
  endedAt: STARTED + 5000,
  environment: "production",
  errors: 1,
  release: "2.14.0",
  segment: 3,
  sessionId: "a".repeat(32),
  startedAt: STARTED,
  url: "https://shop.test/reset?token=abc&page=2",
  user: { avatar: "https://cdn.test/anna.png", id: "user-1", name: "Anna Kovacs" },
  viewport: { height: 900, width: 1440 },
};

const buildBody = (meta: unknown, payload = Bun.gzipSync(JSON.stringify([{ type: 4 }]))) => {
  return new Uint8Array(Buffer.concat([Buffer.from(`${JSON.stringify(meta)}\n`), payload]));
};

const store = (body: Uint8Array<ArrayBuffer>) => {
  const write = vi.fn<(key: string, payload: Uint8Array) => Promise<number>>(() => {
    return Promise.resolve(0);
  });

  return {
    result: storeReplaySegment({
      body,
      context: { userAgent: CHROME },
      filteredQueryParams: null,
      nowMs: NOW,
      projectId: "project-1",
      storage: { write },
    }),
    write,
  };
};

describe("storeReplaySegment", () => {
  it("should write the events under the day, project and session and describe the segment", async () => {
    const payload = Bun.gzipSync(JSON.stringify([{ type: 4 }]));
    const { result, write } = store(buildBody(header, payload));
    const storageKey = `replays/2026-11-22/project-1/${"a".repeat(32)}/3.json.gz`;

    await expect(result).resolves.toEqual({
      projectId: "project-1",
      sessionId: "a".repeat(32),
      segment: 3,
      startedAt: "2026-11-22T14:02:31.000Z",
      endedAt: "2026-11-22T14:02:36.000Z",
      storageKey,
      sizeBytes: payload.byteLength,
      url: "https://shop.test/reset?token=FILTERED&page=2",
      clicks: 2,
      errors: 1,
      activeMs: 1500,
      environment: "production",
      version: "2.14.0",
      userId: "user-1",
      userName: "Anna Kovacs",
      userEmail: "",
      userAvatar: "https://cdn.test/anna.png",
      userUrl: "",
      browserName: "Chrome",
      browserVersion: "141.0.0",
      osName: "Mac OS",
      viewportWidth: 1440,
      viewportHeight: 900,
    });
    expect(write).toHaveBeenCalledWith(storageKey, new Uint8Array(payload), {
      type: "application/json",
    });
  });

  it.each([
    { name: "has no header line", body: new Uint8Array(Buffer.from("{}")) },
    { name: "has a header that is not JSON", body: new Uint8Array(Buffer.from("{\nx")) },
    {
      name: "names a session that is not 32 hex characters",
      body: buildBody({ ...header, sessionId: "../x" }),
    },
    {
      name: "started more than a day ago",
      body: buildBody({ ...header, startedAt: NOW - 86_400_001 }),
    },
    {
      name: "starts more than ten minutes ahead",
      body: buildBody({ ...header, startedAt: NOW + 600_001, endedAt: NOW + 600_002 }),
    },
    { name: "ends before it starts", body: buildBody({ ...header, endedAt: STARTED - 1 }) },
    {
      name: "carries events that are not gzip",
      body: buildBody(header, new Uint8Array(Buffer.from("[]"))),
    },
  ])("should reject a segment that $name without storing it", async ({ body }) => {
    const { result, write } = store(body);

    await expect(result).rejects.toBeInstanceOf(MalformedReplayError);
    expect(write).not.toHaveBeenCalled();
  });

  it("should reject events larger than 32 MiB once decompressed without storing them", async () => {
    const { result, write } = store(
      buildBody(header, Bun.gzipSync(new Uint8Array(32 * 1024 * 1024 + 1))),
    );

    await expect(result).rejects.toBeInstanceOf(ReplayTooLargeError);
    expect(write).not.toHaveBeenCalled();
  });
});
