import { describe, expect, it } from "bun:test";

import { RecentKeys } from "./recent-keys";

describe("RecentKeys", () => {
  it("should remember a key for at least the window and forget it after two", () => {
    const clock = { now: 0 };
    const keys = new RecentKeys({ windowMs: 100, now: () => clock.now });
    keys.add(1, 2);
    keys.add(1, 2);
    clock.now = 150;
    expect(keys.has(1, 2)).toBe(true);
    clock.now = 300;
    expect(keys.has(1, 2)).toBe(false);
  });

  it("should keep every key while growing", () => {
    const keys = new RecentKeys({ windowMs: 1000 });
    Array.from({ length: 5000 }, (_, index) => keys.add(index + 1, index * 7));
    expect(
      Array.from({ length: 5000 }, (_, index) => keys.has(index + 1, index * 7)).every(Boolean),
    ).toBe(true);
    expect(keys.has(5001, 0)).toBe(false);
  });

  it("should forget the oldest keys once it holds its limit", () => {
    const keys = new RecentKeys({ windowMs: 1000, limit: 2 });
    [1, 2, 3, 4, 5].forEach((key) => keys.add(key, key));
    expect(keys.has(1, 1)).toBe(false);
    expect(keys.has(5, 5)).toBe(true);
  });

  it.each([
    { name: "a zero window", windowMs: 0, key: 1 },
    { name: "a request without a key", windowMs: 1000, key: 0 },
  ])("should remember nothing for $name", ({ windowMs, key }) => {
    const keys = new RecentKeys({ windowMs });
    keys.add(key, key);
    expect(keys.has(key, key)).toBe(false);
  });
});
