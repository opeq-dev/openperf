import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";

import { SendPause } from "./send-pause";

describe("SendPause", () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: new Date("2026-01-01T00:00:00Z") });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("should not be active before ingest asks to wait", () => {
    const pause = new SendPause();

    expect(pause.isActive()).toBe(false);
    expect(pause.getRemainingMs()).toBe(0);
  });

  it.each([
    { name: "the seconds of Retry-After", read: () => "30", seconds: 30 },
    {
      name: "the date of Retry-After",
      read: () => new Date(Date.now() + 20_000).toUTCString(),
      seconds: 20,
    },
    { name: "a minute without Retry-After", read: () => null, seconds: 60 },
    { name: "a minute with an unreadable Retry-After", read: () => "soon", seconds: 60 },
    { name: "five minutes at most", read: () => "3600", seconds: 300 },
  ])("should last $name", ({ read, seconds }) => {
    const pause = new SendPause();
    pause.start(read());

    expect(pause.getRemainingMs()).toBe(seconds * 1000);

    vi.advanceTimersByTime(seconds * 1000 - 1);
    expect(pause.isActive()).toBe(true);
    expect(pause.getRemainingMs()).toBe(1);

    vi.advanceTimersByTime(1);
    expect(pause.isActive()).toBe(false);
    expect(pause.getRemainingMs()).toBe(0);
  });
});
