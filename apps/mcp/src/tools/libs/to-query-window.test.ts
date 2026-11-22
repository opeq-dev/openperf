import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";

import { toQueryWindow } from "./to-query-window";

describe("toQueryWindow", () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: new Date("2026-11-04T12:00:00.000Z") });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("should cover the last 24 hours when no range is given", () => {
    expect(toQueryWindow({})).toEqual({
      from: "2026-11-03T12:00:00.000Z",
      to: "2026-11-04T12:00:00.000Z",
    });
  });

  it("should end 24 hours after the start when only the end is missing", () => {
    expect(toQueryWindow({ to: "2026-11-02T00:00:00.000Z" })).toEqual({
      from: "2026-11-01T00:00:00.000Z",
      to: "2026-11-02T00:00:00.000Z",
    });
  });

  it("should reject a range that ends before it starts", () => {
    expect(() =>
      toQueryWindow({ from: "2026-11-04T00:00:00.000Z", to: "2026-11-03T00:00:00.000Z" }),
    ).toThrow("from must precede to");
  });

  it("should reject a range longer than 90 days", () => {
    expect(() =>
      toQueryWindow({ from: "2026-01-01T00:00:00.000Z", to: "2026-11-01T00:00:00.000Z" }),
    ).toThrow("The time range must not exceed 90 days");
  });
});
