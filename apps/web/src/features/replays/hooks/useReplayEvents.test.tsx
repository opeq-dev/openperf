import { afterEach, describe, expect, it, vi } from "bun:test";

import { waitFor } from "@testing-library/react";

import { renderHookWithProviders } from "@/testing";

import { encodeReplayFrames } from "../testing";
import { useReplayEvents } from "./useReplayEvents";

const meta = { type: 4, timestamp: 1000, data: { href: "https://shop.test/" } };

const click = { type: 3, timestamp: 30_000, data: { source: 2 } };

const mockReplayApi = () => {
  const ranges: string[] = [];

  vi.spyOn(globalThis, "fetch").mockImplementation(
    Object.assign(
      (input: RequestInfo | URL, init?: RequestInit) => {
        const url = new URL(new Request(input, init).url);

        if (url.pathname === "/api/v1/replays/s1") {
          return Promise.resolve(
            Response.json({
              segments: [
                { segment: 0, sizeBytes: 10 },
                { segment: 1, sizeBytes: 10 },
                { segment: 3, sizeBytes: 10 },
              ],
            }),
          );
        }

        ranges.push(url.search);
        return Promise.resolve(
          new Response(
            encodeReplayFrames([url.searchParams.get("from") === "0" ? [meta] : [click]]),
          ),
        );
      },
      { preconnect: globalThis.fetch.preconnect },
    ),
  );

  return ranges;
};

afterEach(() => {
  vi.restoreAllMocks();
});

describe("useReplayEvents", () => {
  it("should load every segment batch and derive the timeline from the events", async () => {
    const ranges = mockReplayApi();
    const { result } = renderHookWithProviders(() => useReplayEvents("s1"));

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(ranges).toEqual(["?from=0&to=1", "?from=3&to=3"]);
    expect(result.current.data?.events.map(({ timestamp }) => timestamp)).toEqual([1000, 30_000]);
    expect(result.current.data?.inactive).toEqual([{ startMs: 2000, endMs: 27_000 }]);
    expect(result.current.data?.marks).toEqual([
      { id: 0, kind: "navigation", label: "/", level: "info", offsetMs: 0 },
    ]);
  });
});
