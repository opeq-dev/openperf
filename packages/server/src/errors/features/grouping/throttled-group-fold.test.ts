import { afterEach, beforeEach, describe, expect, it, vi } from "bun:test";

import type { ErrorGroupStatus } from "@openperf/shared";

import { KNOWN_GROUPS_LIMIT } from "../../constants";
import { buildTestErrorGroup, buildTestErrorObservation } from "../../libs/testing";
import type { FoldErrorGroups } from "../../types";
import { getGroupKey } from "./get-group-key";
import { ThrottledGroupFold } from "./throttled-group-fold";

const observation = (fingerprint: string, timestamp = "2026-09-12T00:00:00.000Z") =>
  buildTestErrorObservation({ fingerprint, timestamp });

const foldAs = (status: ErrorGroupStatus) =>
  vi.fn<FoldErrorGroups>((observations) =>
    Promise.resolve(
      new Map(
        observations.map((item) => [
          getGroupKey(item.projectId, item.fingerprint),
          buildTestErrorGroup(item, status),
        ]),
      ),
    ),
  );

const throttled = (fold = foldAs("unresolved")) => ({
  fold,
  groups: new ThrottledGroupFold({ fold, flushMs: 10_000 }),
});

describe("ThrottledGroupFold", () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: Date.parse("2026-09-13T12:00:00.000Z") });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("should fold an unseen group right away", async () => {
    const { fold, groups } = throttled(foldAs("ignored"));
    const folded = await groups.fold([observation("f1")]);
    expect(folded.get(getGroupKey("p1", "f1"))?.status).toBe("ignored");
    expect(fold).toHaveBeenCalledTimes(1);
  });

  it("should answer a recently seen group from memory and defer only its newest observation", async () => {
    const { fold, groups } = throttled();
    await groups.fold([observation("f1")]);
    const folded = await groups.fold([
      observation("f1", "2026-09-12T00:00:02.000Z"),
      observation("f1", "2026-09-12T00:00:01.000Z"),
    ]);
    expect(folded.get(getGroupKey("p1", "f1"))?.status).toBe("unresolved");
    expect(fold).toHaveBeenCalledTimes(1);
    await groups.flush();
    expect(fold).toHaveBeenCalledTimes(2);
    expect(fold.mock.calls[1]?.[0]).toEqual([observation("f1", "2026-09-12T00:00:02.000Z")]);
  });

  it("should go back to postgres once the remembered group expires", async () => {
    const { fold, groups } = throttled();
    await groups.fold([observation("f1")]);
    vi.advanceTimersByTime(10_001);
    await groups.fold([observation("f1")]);
    expect(fold).toHaveBeenCalledTimes(2);
  });

  it("should forget the least recently seen group when too many groups are remembered", async () => {
    const { fold, groups } = throttled();
    await groups.fold(
      Array.from({ length: KNOWN_GROUPS_LIMIT + 1 }, (_, index) => observation(`f${index}`)),
    );
    await groups.fold([observation("f0")]);
    expect(fold).toHaveBeenCalledTimes(2);
    expect(fold.mock.calls[1]?.[0]).toEqual([observation("f0")]);
  });

  it("should keep deferred observations when a flush fails", async () => {
    const fold = foldAs("unresolved");
    const { groups } = throttled(fold);
    await groups.fold([observation("f1")]);
    await groups.fold([observation("f1")]);
    fold.mockRejectedValueOnce(new Error("postgres is away"));
    await groups.flush();
    await groups.flush();
    expect(fold).toHaveBeenCalledTimes(3);
    expect(fold.mock.calls[2]?.[0]).toHaveLength(1);
  });

  it("should flush deferred observations on stop", async () => {
    const { fold, groups } = throttled();
    await groups.fold([observation("f1")]);
    await groups.fold([observation("f1")]);
    await groups.stop();
    expect(fold).toHaveBeenCalledTimes(2);
  });

  it("should flush deferred observations on an interval once started", async () => {
    const { fold, groups } = throttled();
    groups.start();
    await groups.fold([observation("f1")]);
    await groups.fold([observation("f1")]);
    vi.advanceTimersByTime(10_000);
    await Promise.resolve();
    expect(fold).toHaveBeenCalledTimes(2);
    await groups.stop();
  });

  it("should stop flushing on the interval once stopped", async () => {
    const { fold, groups } = throttled();
    groups.start();
    await groups.fold([observation("f1")]);
    await groups.stop();
    await groups.fold([observation("f1")]);
    vi.advanceTimersByTime(10_000);
    await Promise.resolve();
    expect(fold).toHaveBeenCalledTimes(1);
  });

  it.each([
    { flushMs: 10_000, starts: 2, timers: 1 },
    { flushMs: 0, starts: 1, timers: 0 },
  ])(
    "should start $timers timer(s) when started $starts time(s) with flushMs $flushMs",
    async ({ flushMs, starts, timers }) => {
      const setInterval = vi.spyOn(globalThis, "setInterval");
      const groups = new ThrottledGroupFold({ fold: foldAs("unresolved"), flushMs });
      Array.from({ length: starts }).forEach(() => groups.start());
      expect(setInterval).toHaveBeenCalledTimes(timers);
      setInterval.mockRestore();
      await groups.stop();
    },
  );

  it.each([{ flushMs: 0 }, { flushMs: -1 }])(
    "should fold every observation right away when flushMs is $flushMs",
    async ({ flushMs }) => {
      const fold = foldAs("unresolved");
      const groups = new ThrottledGroupFold({ fold, flushMs });
      await groups.fold([observation("f1")]);
      await groups.fold([observation("f1")]);
      await groups.flush();
      expect(fold).toHaveBeenCalledTimes(2);
    },
  );

  it.each([
    { failed: "2026-09-12T00:00:02.000Z", arrived: "2026-09-12T00:00:01.000Z" },
    { failed: "2026-09-12T00:00:01.000Z", arrived: "2026-09-12T00:00:02.000Z" },
  ])(
    "should retry the newest observation after a failed flush of $failed during which $arrived arrived",
    async ({ failed, arrived }) => {
      const { fold, groups } = throttled();
      await groups.fold([observation("f1")]);
      await groups.fold([observation("f1", failed)]);
      const { promise, reject } = Promise.withResolvers<Awaited<ReturnType<FoldErrorGroups>>>();
      fold.mockReturnValueOnce(promise);
      const flushing = groups.flush();
      await Promise.resolve();
      expect(fold).toHaveBeenCalledTimes(2);
      await groups.fold([observation("f1", arrived)]);
      reject(new Error("postgres is away"));
      await flushing;
      await groups.flush();
      expect(fold.mock.calls[2]?.[0]).toEqual([observation("f1", "2026-09-12T00:00:02.000Z")]);
    },
  );
});
