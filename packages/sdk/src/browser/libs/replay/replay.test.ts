import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";

import type { Session, SessionMode } from "../session";
import { Replay } from "./replay";
import type {
  ReplayEvent,
  ReplayRecorder,
  ReplaySendResult,
  SendReplayParams,
  StartRecorderParams,
} from "./types";

const STORAGE_KEY = "openperf.session";

const meta = (timestamp: number, href = "https://app.test/"): ReplayEvent => {
  return { data: { href }, timestamp, type: 4 };
};
const snapshot = (timestamp: number): ReplayEvent => ({ data: {}, timestamp, type: 2 });
const click = (timestamp: number): ReplayEvent => {
  return { data: { source: 2, type: 2 }, timestamp, type: 3 };
};

const createReplay = (mode: SessionMode, results: ReplaySendResult[] = []) => {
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
    getContext: () => ({ environment: "test", release: undefined, user: { id: "user-1" } }),
    recorder,
    session,
    transport: {
      send: (params) => {
        sent.push(params);
        return Promise.resolve(results.shift() ?? "sent");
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
    vi.setSystemTime(0);
    sessionStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("should send recorded events as a described segment when the flush interval passes", async () => {
    const { emit, sent } = createReplay("session");
    emit(meta(1000));
    emit(snapshot(1010));
    emit(click(2000));
    emit(click(3500));

    await vi.advanceTimersByTimeAsync(5000);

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
    vi.setSystemTime(2000);
    replay.addBreadcrumb({ category: "ui.click", data: {}, level: "info", message: "button" });
    vi.setSystemTime(2500);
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
    vi.setSystemTime(500);
    replay.addBreadcrumb({ category: "fetch", data: {}, level: "info", message: "" });
    await vi.advanceTimersByTimeAsync(6000);
    await replay.flush(true);

    expect(sent).toEqual([]);

    emit(meta(7000));
    emit(snapshot(7010));
    await vi.advanceTimersByTimeAsync(5000);

    expect(readTimes(sent[0])).toEqual([500, 7000, 7010]);
  });

  it("should keep only the last minute of what happened before the first snapshot", async () => {
    const { emit, replay, sent } = createReplay("session");
    vi.setSystemTime(500);
    replay.addBreadcrumb({ category: "fetch", data: {}, level: "info", message: "" });
    vi.setSystemTime(70_000);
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
    await vi.advanceTimersByTimeAsync(5000);

    expect(sent.map((segment) => readTimes(segment))).toEqual([[1000, 1010, 2000], [700_000]]);
  });

  it("should send nothing while a session that records on error has no error", async () => {
    const { emit, replay, sent } = createReplay("error");
    emit(meta(1000));
    emit(snapshot(1010));
    vi.setSystemTime(2000);
    replay.addBreadcrumb({ category: "ui.click", data: {}, level: "info", message: "button" });

    await vi.advanceTimersByTimeAsync(120_000);
    await replay.flush(true);

    expect(sent).toEqual([]);
  });

  it("should send the last two buffer windows and keep recording when an error happens", async () => {
    const { emit, replay, sent, starts, stop } = createReplay("error");
    emit(meta(1000));
    emit(snapshot(1010));
    emit(click(30_000));
    vi.setSystemTime(62_000);
    emit(click(62_000));
    emit(click(100_000));
    vi.setSystemTime(123_000);
    emit(click(123_000));
    vi.setSystemTime(124_000);

    replay.captureError({ message: "card declined", type: "Error" });
    await vi.advanceTimersByTimeAsync(0);

    expect(readTimes(sent[0])).toEqual([
      62_000, 62_000, 100_000, 123_000, 123_000, 123_000, 124_000,
    ]);
    expect(sent[0]?.header).toMatchObject({ errors: 1, segment: 0, startedAt: 62_000 });
    expect(stop).not.toHaveBeenCalled();
    expect(starts).toHaveLength(1);
    expect(readStoredSession()).toMatchObject({ mode: "session" });

    emit(click(130_000));
    await vi.advanceTimersByTimeAsync(5000);

    expect(sent[1]?.header.segment).toBe(1);
  });

  it("should start the buffer over from a fresh snapshot when an error follows a long idle time", async () => {
    const { emit, replay, sent } = createReplay("error");
    emit(meta(1000));
    emit(snapshot(1010));
    vi.setSystemTime(901_000);

    replay.captureError({ message: "card declined", type: "Error" });
    await vi.advanceTimersByTimeAsync(0);

    expect(readTimes(sent[0])).toEqual([901_000, 901_000, 901_000]);
    expect(sent[0]?.header).toMatchObject({ endedAt: 901_000, startedAt: 901_000 });
  });

  it("should replace a recorded change that ends a long idle time with a snapshot that already contains it", async () => {
    const { emit, replay, sent, takeFullSnapshot } = createReplay("error");
    emit(meta(1000));
    emit(snapshot(1010));
    vi.setSystemTime(901_000);
    emit(click(901_000));
    vi.setSystemTime(902_000);

    replay.captureError({ message: "card declined", type: "Error" });
    await vi.advanceTimersByTimeAsync(0);

    expect(takeFullSnapshot).toHaveBeenCalledOnce();
    expect(readTimes(sent[0])).toEqual([901_000, 901_000, 902_000]);
  });

  it("should stop recording for the session when ingest rejects a segment", async () => {
    const { emit, replay, sent, stop } = createReplay("session", ["rejected"]);
    emit(meta(1000));
    emit(snapshot(1010));
    await replay.flush(false);
    emit(click(2000));
    replay.captureError({ message: "card declined", type: "Error" });
    await vi.advanceTimersByTimeAsync(5000);

    expect(stop).toHaveBeenCalledOnce();
    expect(sent).toHaveLength(1);
    expect(readStoredSession()).toMatchObject({ mode: "off" });
  });

  it("should take a full snapshot when a segment fails to send", async () => {
    const { emit, replay, takeFullSnapshot } = createReplay("session", ["failed", "sent"]);
    emit(meta(1000));
    emit(snapshot(1010));
    await replay.flush(false);
    emit(click(2000));
    await replay.flush(false);

    expect(takeFullSnapshot).toHaveBeenCalledOnce();
  });

  it("should stop recording when the session is older than an hour", async () => {
    const { emit, sent, stop } = createReplay("session");
    emit(click(60 * 60 * 1000 + 1));

    await vi.advanceTimersByTimeAsync(5000);

    expect(stop).toHaveBeenCalledOnce();
    expect(sent).toEqual([]);
  });
});
