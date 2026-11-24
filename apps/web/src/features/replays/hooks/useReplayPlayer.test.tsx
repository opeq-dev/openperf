import { afterEach, beforeEach, describe, expect, it, mock, vi } from "bun:test";

import { act, renderHook } from "@testing-library/react";

import type { ReplayPeriod } from "../libs";
import { createFakeReplayer } from "../testing";
import { useReplayPlayer } from "./useReplayPlayer";

const frames: FrameRequestCallback[] = [];

const runFrame = () => act(() => frames.at(-1)?.(0));

const renderPlayer = async (inactive: ReplayPeriod[] = []) => {
  const fake = createFakeReplayer();
  void mock.module("@rrweb/replay", () => ({ Replayer: fake.Replayer }));
  const { Replayer } = await import("@rrweb/replay");
  const replayer = new Replayer([], {});
  const rendered = renderHook(() =>
    useReplayPlayer({ durationMs: 60_000, inactive, replayer, startMs: 0 }),
  );

  const [player] = fake.players;

  if (!player) {
    throw new Error("The player was not created");
  }

  return { player, ...rendered };
};

beforeEach(() => {
  frames.length = 0;
  vi.spyOn(globalThis, "requestAnimationFrame").mockImplementation((callback) =>
    frames.push(callback),
  );
  vi.spyOn(globalThis, "cancelAnimationFrame").mockImplementation(() => undefined);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("useReplayPlayer", () => {
  it("should play from the current position and pause again", async () => {
    const { player, result } = await renderPlayer();

    act(() => result.current.seek(5000));
    act(() => result.current.toggle());
    expect(result.current.playing).toBe(true);
    act(() => result.current.toggle());

    expect(result.current.playing).toBe(false);
    expect(player.play.mock.calls).toEqual([[5000]]);
    expect(player.pause.mock.calls).toEqual([[5000], []]);
  });

  it("should restart from the beginning once the replay has ended", async () => {
    const { player, result } = await renderPlayer();

    act(() => result.current.seek(60_000));
    act(() => result.current.toggle());

    expect(player.play.mock.calls).toEqual([[0]]);
  });

  it("should keep playing from a new position picked during playback", async () => {
    const { player, result } = await renderPlayer();

    act(() => result.current.toggle());
    act(() => result.current.seek(12_000));

    expect(player.play.mock.lastCall).toEqual([12_000]);
    expect(result.current.currentMs).toBe(12_000);
  });

  it("should follow the player time on every frame", async () => {
    const { player, result } = await renderPlayer();
    act(() => result.current.toggle());

    player.currentTime = 4000;
    runFrame();

    expect(result.current.currentMs).toBe(4000);
  });

  it("should jump over an inactive period", async () => {
    const { player, result } = await renderPlayer([{ startMs: 10_000, endMs: 50_000 }]);
    act(() => result.current.toggle());

    player.currentTime = 20_000;
    runFrame();

    expect(player.play.mock.lastCall).toEqual([50_000]);
    expect(result.current.currentMs).toBe(50_000);
  });

  it("should play through an inactive period when skipping is off", async () => {
    const { player, result } = await renderPlayer([{ startMs: 10_000, endMs: 50_000 }]);
    act(() => result.current.setSkipInactive(false));
    act(() => result.current.toggle());

    player.currentTime = 20_000;
    runFrame();

    expect(player.play.mock.calls).toEqual([[0]]);
    expect(result.current.currentMs).toBe(20_000);
  });

  it("should stop once the replay finishes", async () => {
    const { player, result } = await renderPlayer();
    act(() => result.current.toggle());

    act(() => player.emit("finish"));

    expect(result.current.playing).toBe(false);
    expect(player.listeners.has("finish")).toBe(false);
  });

  it("should change the playback speed of the player", async () => {
    const { player, result } = await renderPlayer();

    act(() => result.current.changeSpeed(4));

    expect(result.current.speed).toBe(4);
    expect(player.setConfig.mock.calls).toEqual([[{ speed: 4 }]]);
  });

  it("should not report a time past the end of the replay", async () => {
    const { result } = await renderPlayer();

    act(() => result.current.seek(90_000));

    expect(result.current.currentMs).toBe(60_000);
  });

  it("should not report playback without a player", () => {
    const { result } = renderHook(() =>
      useReplayPlayer({ durationMs: 60_000, inactive: [], replayer: null, startMs: 0 }),
    );

    act(() => result.current.toggle());

    expect(result.current.playing).toBe(false);
    expect(frames).toEqual([]);
  });
});
