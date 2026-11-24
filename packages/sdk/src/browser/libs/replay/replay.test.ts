import { afterEach, beforeEach, describe, expect, it, setSystemTime, vi } from "bun:test";

import type { Session, SessionMode } from "../session";
import { registerDom } from "../testing";
import { Replay } from "./replay";
import type {
  ReplayContext,
  ReplayEvent,
  ReplayRecorder,
  ReplaySendResult,
  SendReplayParams,
  StartRecorderParams,
} from "./types";

registerDom();

const STORAGE_KEY = "openperf.session";

const meta = (timestamp: number, href = "https://app.test/"): ReplayEvent => {
  return { data: { href }, timestamp, type: 4 };
};
const snapshot = (timestamp: number): ReplayEvent => ({ data: {}, timestamp, type: 2 });
const click = (timestamp: number): ReplayEvent => {
  return { data: { source: 2, type: 2 }, timestamp, type: 3 };
};

interface CreateReplayOptions {
  context?: ReplayContext;
  results?: ReplaySendResult[];
}

const createReplay = (mode: SessionMode, options: CreateReplayOptions = {}) => {
  const results = [...(options.results ?? [])];
  const context = options.context ?? {
    environment: "test",
    release: undefined,
    user: { id: "user-1" },
  };
  const session: Session = { id: "a".repeat(32), mode, seenAtMs: 0, segment: 0, startedAtMs: 0 };
  const starts: StartRecorderParams[] = [];
  const sent: SendReplayParams[] = [];
  const stop = vi.fn<() => void>();
  const emit = (event: ReplayEvent, isCheckout = false) => starts.at(-1)?.emit(event, isCheckout);
  const takeFullSnapshot = vi.fn<() => void>(() => {
    emit(meta(Date.now()), true);
    emit(snapshot(Date.now()), true);
  });
  const recorder: ReplayRecorder = {
    start: (params) => {
      starts.push(params);
    },
    stop,
    takeFullSnapshot,
  };
  const replay = new Replay({
    getContext: () => context,
    recorder,
    session,
    transport: {
      send: (params) => {
        sent.push(params);
        return Promise.resolve(results.shift() ?? { status: "sent" });
      },
    },
  });

  replay.start();
  return { emit, replay, sent, starts, stop, takeFullSnapshot };
};

const readStoredSession = (): unknown => {
  return JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "null");
};

const readTimes = (segment: SendReplayParams | undefined) => {
  return segment?.events.map((event) => event.timestamp);
};

describe("Replay", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    setSystemTime(0);
    sessionStorage.clear();
  });

  afterEach(() => {
    setSystemTime();
    vi.useRealTimers();
  });

  it("should send recorded events as a described segment when the flush interval passes", async () => {
    const { emit, sent } = createReplay("session");
    emit(meta(1000));
    emit(snapshot(1010));
    emit(click(2000));
    emit(click(3500));

    vi.advanceTimersByTime(5000);
    await Promise.resolve();

    expect(sent).toHaveLength(1);
    expect(sent[0]).toMatchObject({
      events: [meta(1000), snapshot(1010), click(2000), click(3500)],
      header: {
        activeMs: 1500,
        clicks: 2,
        endedAt: 3500,
        environment: "test",
        errors: 0,
        segment: 0,
        sessionId: "a".repeat(32),
        startedAt: 1000,
        url: "https://app.test/",
        user: { id: "user-1" },
      },
      keepalive: false,
    });
    expect(sent[0]?.header).not.toHaveProperty("release");
  });

  it("should number each segment after the previous one and store the next number", async () => {
    const { emit, replay, sent } = createReplay("session");
    emit(meta(1000));
    emit(snapshot(1010));
    await replay.flush(false);
    emit(click(7000));
    await replay.flush(true);

    expect(sent.map((segment) => [segment.header.segment, segment.keepalive])).toEqual([
      [0, false],
      [1, true],
    ]);
    expect(readStoredSession()).toMatchObject({ mode: "session", seenAtMs: 7000, segment: 2 });
  });

  it("should hide filtered query parameters in a recorded page address and report it as the segment's page", async () => {
    const { emit, replay, sent } = createReplay("session");
    emit(meta(1000, "https://app.test/reset?token=abc&page=2"));
    emit(snapshot(1010));
    await replay.flush(false);

    expect(sent[0]?.events[0]).toEqual(meta(1000, "https://app.test/reset?token=FILTERED&page=2"));
    expect(sent[0]?.header.url).toBe("https://app.test/reset?token=FILTERED&page=2");
  });

  it("should record breadcrumbs and errors at the time they happen and count the errors of each segment", async () => {
    const { emit, replay, sent } = createReplay("session");
    emit(meta(1000));
    emit(snapshot(1010));
    setSystemTime(2000);
    replay.addBreadcrumb({ category: "ui.click", data: {}, level: "info", message: "button" });
    setSystemTime(2500);
    replay.captureError({ message: "card declined", type: "Error" });
    await replay.flush(false);
    emit(click(9500));
    await replay.flush(false);

    expect(sent.map((segment) => segment.header.errors)).toEqual([1, 0]);
    expect(sent[0]?.events.slice(2)).toEqual([
      {
        data: {
          payload: { category: "ui.click", data: {}, level: "info", message: "button" },
          tag: "breadcrumb",
        },
        timestamp: 2000,
        type: 5,
      },
      {
        data: { payload: { message: "card declined", type: "Error" }, tag: "error" },
        timestamp: 2500,
        type: 5,
      },
    ]);
  });

  it("should hold what happens while the page loads and send it with the first snapshot", async () => {
    const { emit, replay, sent } = createReplay("session");
    setSystemTime(500);
    replay.addBreadcrumb({ category: "fetch", data: {}, level: "info", message: "" });
    vi.advanceTimersByTime(6000);
    await Promise.resolve();
    await replay.flush(true);

    expect(sent).toEqual([]);

    emit(meta(7000));
    emit(snapshot(7010));
    vi.advanceTimersByTime(5000);
    await Promise.resolve();

    expect(readTimes(sent[0])).toEqual([500, 7000, 7010]);
  });

  it("should keep only the last minute of what happened before the first snapshot", async () => {
    const { emit, replay, sent } = createReplay("session");
    setSystemTime(500);
    replay.addBreadcrumb({ category: "fetch", data: {}, level: "info", message: "" });
    setSystemTime(70_000);
    replay.addBreadcrumb({ category: "fetch", data: {}, level: "info", message: "" });
    emit(meta(71_000));
    emit(snapshot(71_010));
    await replay.flush(false);

    expect(readTimes(sent[0])).toEqual([70_000, 71_000, 71_010]);
  });

  it("should send the waiting events on their own when the next one arrives after the flush timer stalled", async () => {
    const { emit, sent } = createReplay("session");
    emit(meta(1000));
    emit(snapshot(1010));
    emit(click(2000));
    emit(click(700_000));
    vi.advanceTimersByTime(5000);
    await Promise.resolve();

    expect(sent.map((segment) => readTimes(segment))).toEqual([[1000, 1010, 2000], [700_000]]);
  });

  it("should send nothing while a session that records on error has no error", async () => {
    const { emit, replay, sent } = createReplay("error");
    emit(meta(1000));
    emit(snapshot(1010));
    setSystemTime(2000);
    replay.addBreadcrumb({ category: "ui.click", data: {}, level: "info", message: "button" });

    vi.advanceTimersByTime(120_000);
    await Promise.resolve();
    await replay.flush(true);

    expect(sent).toEqual([]);
  });

  it("should send the last two buffer windows and keep recording when an error happens", async () => {
    const { emit, replay, sent, starts, stop } = createReplay("error");
    emit(meta(1000));
    emit(snapshot(1010));
    emit(click(30_000));
    setSystemTime(62_000);
    emit(click(62_000));
    emit(click(100_000));
    setSystemTime(123_000);
    emit(click(123_000));
    setSystemTime(124_000);

    replay.captureError({ message: "card declined", type: "Error" });
    vi.advanceTimersByTime(0);
    await Promise.resolve();

    expect(readTimes(sent[0])).toEqual([
      62_000, 62_000, 100_000, 123_000, 123_000, 123_000, 124_000,
    ]);
    expect(sent[0]?.header).toMatchObject({ errors: 1, segment: 0, startedAt: 62_000 });
    expect(stop).not.toHaveBeenCalled();
    expect(starts).toHaveLength(1);
    expect(readStoredSession()).toMatchObject({ mode: "session" });

    emit(click(130_000));
    vi.advanceTimersByTime(5000);
    await Promise.resolve();

    expect(sent[1]?.header.segment).toBe(1);
  });

  it("should start the buffer over from a fresh snapshot when an error follows a long idle time", async () => {
    const { emit, replay, sent } = createReplay("error");
    emit(meta(1000));
    emit(snapshot(1010));
    setSystemTime(901_000);

    replay.captureError({ message: "card declined", type: "Error" });
    vi.advanceTimersByTime(0);
    await Promise.resolve();

    expect(readTimes(sent[0])).toEqual([901_000, 901_000, 901_000]);
    expect(sent[0]?.header).toMatchObject({ endedAt: 901_000, startedAt: 901_000 });
  });

  it("should replace a recorded change that ends a long idle time with a snapshot that already contains it", async () => {
    const { emit, replay, sent, takeFullSnapshot } = createReplay("error");
    emit(meta(1000));
    emit(snapshot(1010));
    setSystemTime(901_000);
    emit(click(901_000));
    setSystemTime(902_000);

    replay.captureError({ message: "card declined", type: "Error" });
    vi.advanceTimersByTime(0);
    await Promise.resolve();

    expect(takeFullSnapshot).toHaveBeenCalledOnce();
    expect(readTimes(sent[0])).toEqual([901_000, 901_000, 902_000]);
  });

  it("should stop recording for the session when ingest rejects a segment", async () => {
    const { emit, replay, sent, stop } = createReplay("session", {
      results: [{ status: "rejected" }],
    });
    emit(meta(1000));
    emit(snapshot(1010));
    await replay.flush(false);
    emit(click(2000));
    replay.captureError({ message: "card declined", type: "Error" });
    vi.advanceTimersByTime(5000);
    await Promise.resolve();

    expect(stop).toHaveBeenCalledOnce();
    expect(sent).toHaveLength(1);
    expect(readStoredSession()).toMatchObject({ mode: "off" });
  });

  it("should send nothing and take no snapshot while the page stays idle after a segment fails to send", async () => {
    const { emit, replay, sent, takeFullSnapshot } = createReplay("session", {
      results: [{ status: "failed" }],
    });
    emit(meta(1000));
    emit(snapshot(1010));
    await replay.flush(false);

    vi.advanceTimersByTime(600_000);
    await Promise.resolve();
    await replay.flush(true);

    expect(sent).toHaveLength(1);
    expect(takeFullSnapshot).not.toHaveBeenCalled();
  });

  it("should start over from a fresh snapshot on the first change after the wait when a segment fails to send", async () => {
    const { emit, replay, sent, takeFullSnapshot } = createReplay("session", {
      results: [{ status: "failed" }],
    });
    emit(meta(1000));
    emit(snapshot(1010));
    await replay.flush(false);
    setSystemTime(4999);
    emit(click(4999));

    expect(takeFullSnapshot).not.toHaveBeenCalled();

    setSystemTime(5000);
    emit(click(5000));
    emit(click(6000));
    vi.advanceTimersByTime(5000);
    await Promise.resolve();

    expect(takeFullSnapshot).toHaveBeenCalledOnce();
    expect(sent.map((segment) => readTimes(segment))).toEqual([
      [1000, 1010],
      [5000, 5000, 6000],
    ]);
    expect(sent[1]?.events.map((event) => event.type)).toEqual([4, 2, 3]);
  });

  it("should send an error reported during the wait with the fresh snapshot and count it", async () => {
    const { emit, replay, sent } = createReplay("session", { results: [{ status: "failed" }] });
    emit(meta(1000));
    emit(snapshot(1010));
    await replay.flush(false);
    setSystemTime(2000);
    replay.captureError({ message: "card declined", type: "Error" });
    setSystemTime(5000);
    emit(click(5000));
    await replay.flush(false);

    expect(readTimes(sent[1])).toEqual([2000, 5000, 5000]);
    expect(sent[1]?.header).toMatchObject({ errors: 1, segment: 1 });
  });

  it.each([
    { failures: 1, waitMs: 5000 },
    { failures: 2, waitMs: 10_000 },
    { failures: 3, waitMs: 20_000 },
    { failures: 4, waitMs: 40_000 },
    { failures: 5, waitMs: 60_000 },
    { failures: 6, waitMs: 60_000 },
  ])(
    "should wait $waitMs ms before starting over after failure $failures in a row",
    async ({ failures, waitMs }) => {
      const { emit, replay, takeFullSnapshot } = createReplay("session", {
        results: Array.from({ length: failures }, () => ({ status: "failed" })),
      });
      emit(meta(0));
      emit(snapshot(0));
      await replay.flush(false);

      for (const failure of Array.from({ length: failures - 1 }, (_, index) => index + 1)) {
        setSystemTime(failure * 300_000);
        emit(click(failure * 300_000));
        await replay.flush(false);
      }

      const failedAtMs = (failures - 1) * 300_000;
      setSystemTime(failedAtMs + waitMs - 1);
      emit(click(failedAtMs + waitMs - 1));

      expect(takeFullSnapshot).toHaveBeenCalledTimes(failures - 1);

      setSystemTime(failedAtMs + waitMs);
      emit(click(failedAtMs + waitMs));

      expect(takeFullSnapshot).toHaveBeenCalledTimes(failures);
    },
  );

  it("should return to the shortest wait when a segment is sent after failed ones", async () => {
    const { emit, replay, takeFullSnapshot } = createReplay("session", {
      results: [
        { status: "failed" },
        { status: "failed" },
        { status: "sent" },
        { status: "failed" },
      ],
    });
    emit(meta(0));
    emit(snapshot(0));
    await replay.flush(false);
    setSystemTime(300_000);
    emit(click(300_000));
    await replay.flush(false);
    setSystemTime(600_000);
    emit(click(600_000));
    await replay.flush(false);
    emit(click(601_000));
    await replay.flush(false);
    setSystemTime(606_000);
    emit(click(606_000));

    expect(takeFullSnapshot).toHaveBeenCalledTimes(3);
  });

  it("should wait once when segments sent together fail", async () => {
    const { emit, replay, takeFullSnapshot } = createReplay("session", {
      results: [{ status: "failed" }, { status: "failed" }],
    });
    emit(meta(0));
    emit(snapshot(0));
    const first = replay.flush(false);
    emit(click(100));
    await Promise.all([first, replay.flush(false)]);
    setSystemTime(5000);
    emit(click(5000));

    expect(takeFullSnapshot).toHaveBeenCalledOnce();
  });

  it("should wait for the server retry delay without taking snapshots early when rate limited", async () => {
    const { emit, replay, sent, takeFullSnapshot } = createReplay("session", {
      results: [{ retryAfterMs: 30_000, status: "failed" }],
    });
    emit(meta(1000));
    emit(snapshot(1010));
    await replay.flush(false);

    setSystemTime(29_999);
    emit(click(29_999));

    expect(takeFullSnapshot).not.toHaveBeenCalled();

    setSystemTime(30_000);
    emit(click(30_000));
    vi.advanceTimersByTime(5000);
    await Promise.resolve();

    expect(takeFullSnapshot).toHaveBeenCalledOnce();
    expect(sent).toHaveLength(2);
    expect(readStoredSession()).toMatchObject({ mode: "session" });
  });

  it("should keep the longest retry delay when segments sent together fail", async () => {
    const { emit, replay, takeFullSnapshot } = createReplay("session", {
      results: [{ status: "failed" }, { retryAfterMs: 30_000, status: "failed" }],
    });
    emit(meta(0));
    emit(snapshot(0));
    const first = replay.flush(false);
    emit(click(100));
    await Promise.all([first, replay.flush(false)]);

    setSystemTime(29_999);
    emit(click(29_999));

    expect(takeFullSnapshot).not.toHaveBeenCalled();

    setSystemTime(30_000);
    emit(click(30_000));

    expect(takeFullSnapshot).toHaveBeenCalledOnce();
  });

  it("should truncate oversized header strings after filtering query parameters", async () => {
    const longUrl = `https://app.test/reset?token=secret&q=${"x".repeat(3000)}`;
    const { emit, replay, sent } = createReplay("session", {
      context: {
        environment: "e".repeat(300),
        release: "r".repeat(300),
        user: {
          avatar: `https://cdn.test/${"a".repeat(2500)}`,
          email: `${"m".repeat(300)}@app.test`,
          id: "i".repeat(300),
          name: "n".repeat(300),
          url: `https://app.test/u/${"p".repeat(2500)}`,
        },
      },
    });
    emit(meta(1000, longUrl));
    emit(snapshot(1010));
    await replay.flush(false);

    expect(sent[0]?.header).toMatchObject({
      environment: "e".repeat(256),
      release: "r".repeat(256),
      url: `https://app.test/reset?token=FILTERED&q=${"x".repeat(2048 - "https://app.test/reset?token=FILTERED&q=".length)}`,
      user: {
        avatar: `https://cdn.test/${"a".repeat(2048 - "https://cdn.test/".length)}`,
        email: "m".repeat(256),
        id: "i".repeat(256),
        name: "n".repeat(256),
        url: `https://app.test/u/${"p".repeat(2048 - "https://app.test/u/".length)}`,
      },
    });
  });

  it("should omit environment from the header when no environment is configured", async () => {
    const { emit, replay, sent } = createReplay("session", {
      context: { environment: undefined, release: undefined, user: null },
    });
    emit(meta(1000));
    emit(snapshot(1010));
    await replay.flush(false);

    expect(sent[0]?.header).not.toHaveProperty("environment");
  });

  it("should stop recording when the session is older than an hour", async () => {
    const { emit, sent, stop } = createReplay("session");
    emit(click(60 * 60 * 1000 + 1));

    vi.advanceTimersByTime(5000);
    await Promise.resolve();

    expect(stop).toHaveBeenCalledOnce();
    expect(sent).toEqual([]);
  });
});
