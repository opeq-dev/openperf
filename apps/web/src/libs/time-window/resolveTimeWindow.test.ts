import { describe, expect, it } from "vite-plus/test";

import { resolveTimeWindow } from "./resolveTimeWindow";

const now = Date.parse("2026-09-13T11:59:58.900Z");

const resolveHour = (at: number) =>
  resolveTimeWindow({ search: { range: "1h" }, defaultRange: "1h", now: at });

describe("resolveTimeWindow", () => {
  it("should floor the end of a relative window to its step", () => {
    expect(resolveTimeWindow({ search: { range: "1h" }, defaultRange: "24h", now })).toEqual({
      range: "1h",
      from: "2026-09-13T10:59:30.000Z",
      to: "2026-09-13T11:59:30.000Z",
      custom: false,
      stepMs: 30_000,
    });
  });

  it("should keep the bounds inside one step and advance by one step across a boundary", () => {
    const before = resolveHour(now);

    expect(resolveHour(now + 1000)).toEqual(before);
    expect(resolveHour(now + 1200).to).toBe("2026-09-13T12:00:00.000Z");
    expect(Date.parse(resolveHour(now + 1200).to) - Date.parse(before.to)).toBe(30_000);
  });

  it("should keep the span equal to the range length", () => {
    const window = resolveTimeWindow({ search: { range: "24h" }, defaultRange: "1h", now });
    expect(Date.parse(window.to) - Date.parse(window.from)).toBe(24 * 3_600_000);
    expect(window.stepMs).toBe(300_000);
  });

  it("should use the page default when the search has no range", () => {
    const window = resolveTimeWindow({ search: {}, defaultRange: "7d", now });
    expect(window.range).toBe("7d");
    expect(Date.parse(window.to) - Date.parse(window.from)).toBe(7 * 24 * 3_600_000);
  });

  it("should pass a custom window through untouched and flag it custom", () => {
    expect(
      resolveTimeWindow({
        search: { range: "1h", from: "2026-09-01T00:00:00.000Z", to: "2026-09-02T00:00:00.000Z" },
        defaultRange: "24h",
        now,
      }),
    ).toEqual({
      range: "1h",
      from: "2026-09-01T00:00:00.000Z",
      to: "2026-09-02T00:00:00.000Z",
      custom: true,
      stepMs: 0,
    });
  });

  it("should ignore a custom window whose bounds are inverted", () => {
    const window = resolveTimeWindow({
      search: { from: "2026-09-02T00:00:00.000Z", to: "2026-09-01T00:00:00.000Z" },
      defaultRange: "24h",
      now,
    });
    expect(window.custom).toBe(false);
    expect(window.range).toBe("24h");
  });
});
