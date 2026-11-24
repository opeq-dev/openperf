import { afterEach, describe, expect, it, vi } from "bun:test";

import { mockFetch } from "@/testing";

import { encodeReplayFrames } from "../testing";
import { fetchReplayEvents } from "./fetchReplayEvents";

const meta = { type: 4, timestamp: 1000, data: { href: "https://shop.test/" } };

const snapshot = { type: 2, timestamp: 1001, data: {} };

afterEach(() => {
  vi.restoreAllMocks();
});

describe("fetchReplayEvents", () => {
  it("should decode the events of every frame in the segment range", async () => {
    const { readCalls } = mockFetch({
      "GET /api/v1/replays/s1/segments": new Response(
        encodeReplayFrames([[meta, "noise", { type: 3 }], { events: [] }, [snapshot]]),
      ),
    });

    const events = await fetchReplayEvents({
      range: { from: 0, to: 2 },
      sessionId: "s1",
      signal: new AbortController().signal,
    });

    expect(events.map(({ timestamp }) => timestamp)).toEqual([meta.timestamp, snapshot.timestamp]);
    expect((await readCalls()).map(({ path }) => path)).toEqual([
      "/api/v1/replays/s1/segments?from=0&to=2",
    ]);
  });
});
