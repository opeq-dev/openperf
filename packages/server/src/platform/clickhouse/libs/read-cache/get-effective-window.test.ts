import { describe, expect, it } from "vite-plus/test";

import { LIVE_THRESHOLD_MS } from "./constants";
import { getEffectiveWindow } from "./get-effective-window";

const now = new Date("2026-09-13T12:00:00.000Z");

describe("getEffectiveWindow", () => {
  it("should floor a live window to its step when the window is still open", () => {
    expect(
      getEffectiveWindow({ from: "2026-09-13T11:15:47.120Z", to: "2026-09-13T11:59:58.900Z", now }),
    ).toEqual({
      from: "2026-09-13T11:15:30.000Z",
      to: "2026-09-13T11:59:30.000Z",
      ttlMs: 30_000,
    });
  });

  it("should floor a live day to five minutes and live that long", () => {
    expect(
      getEffectiveWindow({ from: "2026-09-12T11:57:13.000Z", to: "2026-09-13T11:59:58.000Z", now }),
    ).toEqual({
      from: "2026-09-12T11:55:00.000Z",
      to: "2026-09-13T11:55:00.000Z",
      ttlMs: 300_000,
    });
  });

  it("should keep a closed window's bounds exact when the window ended long ago", () => {
    expect(
      getEffectiveWindow({ from: "2026-09-13T10:00:00.000Z", to: "2026-09-13T11:00:00.000Z", now }),
    ).toEqual({
      from: "2026-09-13T10:00:00.000Z",
      to: "2026-09-13T11:00:00.000Z",
      ttlMs: 600_000,
    });
  });

  it("should cache a closed window for an hour when it ended hours ago", () => {
    expect(
      getEffectiveWindow({ from: "2026-09-13T05:00:00.000Z", to: "2026-09-13T07:00:00.000Z", now })
        .ttlMs,
    ).toBe(3_600_000);
  });

  it("should cache a closed window for a day when it ended days ago", () => {
    expect(
      getEffectiveWindow({ from: "2026-09-01T00:00:00.000Z", to: "2026-09-07T00:00:00.000Z", now })
        .ttlMs,
    ).toBe(86_400_000);
  });

  it("should floor a live ninety-day window to six hours and live that long", () => {
    expect(
      getEffectiveWindow({ from: "2026-06-15T11:59:00.000Z", to: "2026-09-13T11:59:00.000Z", now }),
    ).toEqual({
      from: "2026-06-15T06:00:00.000Z",
      to: "2026-09-13T06:00:00.000Z",
      ttlMs: 21_600_000,
    });
  });

  it("should treat a window ending exactly at the liveness threshold as live", () => {
    const to = new Date(now.getTime() - LIVE_THRESHOLD_MS).toISOString();
    expect(getEffectiveWindow({ from: "2026-09-13T11:15:00.000Z", to, now }).ttlMs).toBe(30_000);
  });

  it("should push from one step back when flooring would collapse the window", () => {
    expect(
      getEffectiveWindow({ from: "2026-09-13T11:59:41.000Z", to: "2026-09-13T11:59:52.000Z", now }),
    ).toEqual({
      from: "2026-09-13T11:59:00.000Z",
      to: "2026-09-13T11:59:30.000Z",
      ttlMs: 30_000,
    });
  });

  it("should extend a live list window to the next step so the newest rows are included", () => {
    expect(
      getEffectiveWindow({
        from: "2026-09-13T10:59:58.900Z",
        to: "2026-09-13T11:59:58.900Z",
        now,
        mode: "list",
      }),
    ).toEqual({
      from: "2026-09-13T10:59:30.000Z",
      to: "2026-09-13T12:00:00.000Z",
      ttlMs: 30_000,
    });
  });

  it("should treat an end floored to its step as live when it is within one step of now", () => {
    expect(
      getEffectiveWindow({ from: "2026-09-12T11:56:00.000Z", to: "2026-09-13T11:56:00.000Z", now })
        .ttlMs,
    ).toBe(300_000);
  });

  it("should keep a closed list window exact", () => {
    expect(
      getEffectiveWindow({
        from: "2026-09-13T10:00:00.000Z",
        to: "2026-09-13T11:00:00.000Z",
        now,
        mode: "list",
      }),
    ).toEqual({
      from: "2026-09-13T10:00:00.000Z",
      to: "2026-09-13T11:00:00.000Z",
      ttlMs: 600_000,
    });
  });

  it.each([
    { name: "a day", from: "2026-09-12T11:59:30.000Z", ttlMs: 60_000 },
    { name: "a week", from: "2026-09-06T11:59:30.000Z", ttlMs: 180_000 },
    { name: "a month", from: "2026-08-14T11:59:30.000Z", ttlMs: 300_000 },
  ])("should keep a live list of $name cached longer as the window grows", ({ from, ttlMs }) => {
    const window = getEffectiveWindow({ from, to: "2026-09-13T11:59:30.000Z", now, mode: "list" });
    expect(window.ttlMs).toBe(ttlMs);
  });
});
