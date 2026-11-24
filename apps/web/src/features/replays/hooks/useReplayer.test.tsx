import { describe, expect, it, mock } from "bun:test";

import { act, renderHook, waitFor } from "@testing-library/react";

import type { ReplayEvent } from "../libs";
import { createFakeReplayer } from "../testing";
import { useReplayer } from "./useReplayer";

const events = Array.from<ReplayEvent>({ length: 2 });

const renderReplayer = (replayEvents: ReplayEvent[] | undefined) => {
  const { players, Replayer } = createFakeReplayer();
  void mock.module("@rrweb/replay", () => ({ Replayer }));
  const rootRef = { current: document.createElement("div") };
  const rendered = renderHook(() => useReplayer({ events: replayEvents, rootRef, startMs: 4000 }));

  return { players, rootRef, ...rendered };
};

describe("useReplayer", () => {
  it("should mount a player into the root paused at the start offset", async () => {
    const { players, result, rootRef } = renderReplayer(events);

    await waitFor(() => {
      expect(result.current.replayer).not.toBeNull();
    });

    expect(players).toHaveLength(1);
    expect(players[0]?.config.root).toBe(rootRef.current);
    expect(players[0]?.pause.mock.calls).toEqual([[4000]]);
  });

  it.each([
    { name: "no events", replayEvents: undefined },
    { name: "a single event", replayEvents: events.slice(0, 1) },
  ])("should not mount a player for $name", async ({ replayEvents }) => {
    const { players } = renderReplayer(replayEvents);

    await act(() => Promise.resolve());

    expect(players).toEqual([]);
  });

  it("should follow the size of the recorded viewport", async () => {
    const { players, result } = renderReplayer(events);
    await waitFor(() => {
      expect(result.current.replayer).not.toBeNull();
    });

    act(() => players[0]?.emit("resize", { width: 1280, height: 720 }));
    act(() => players[0]?.emit("resize", "unknown"));

    expect(result.current.viewport).toEqual({ width: 1280, height: 720 });
  });

  it("should destroy the player on unmount", async () => {
    const { players, result, unmount } = renderReplayer(events);
    await waitFor(() => {
      expect(result.current.replayer).not.toBeNull();
    });

    unmount();

    expect(players[0]?.destroy).toHaveBeenCalledTimes(1);
  });

  it("should not mount a player once unmounted before the player loads", async () => {
    const { players, unmount } = renderReplayer(events);

    unmount();
    await act(() => Promise.resolve());

    expect(players).toEqual([]);
  });
});
