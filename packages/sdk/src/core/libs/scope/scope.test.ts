import { afterEach, beforeEach, describe, expect, it, vi } from "bun:test";

import { Scope } from "./scope";

describe("Scope", () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: Date.UTC(2026, 0, 1) });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("should keep the latest hundred breadcrumbs in time order", () => {
    const scope = new Scope();

    Array.from({ length: 101 }, (_, index) => {
      vi.advanceTimersByTime(1000);
      scope.addBreadcrumb({ category: "step", message: `${index}` });
    });

    const breadcrumbs = scope.getBreadcrumbs();

    expect(breadcrumbs).toHaveLength(100);
    expect(breadcrumbs.at(0)?.message).toBe("1");
    expect(breadcrumbs.at(-1)).toEqual({
      category: "step",
      data: {},
      level: "info",
      message: "100",
      timestamp: "2026-01-01T00:01:41.000Z",
    });
  });

  it("should start a clone with the scope's data and change each one apart", () => {
    const scope = new Scope();
    scope.setTag("region", "eu");
    scope.setUser({ id: "admin" });
    scope.addBreadcrumb({ category: "app", message: "started" });

    const clone = scope.clone();
    clone.setUser({ id: "user-1" });
    clone.addBreadcrumb({ category: "db", message: "select orders" });
    scope.setTag("region", "us");

    expect(clone.getAttributes()).toEqual({ region: "eu", "user.id": "user-1" });
    expect(clone.getBreadcrumbs().map((breadcrumb) => breadcrumb.message)).toEqual([
      "started",
      "select orders",
    ]);
    expect(clone.getUser()).toEqual({ id: "user-1" });
    expect(scope.getAttributes()).toEqual({ region: "us", "user.id": "admin" });
    expect(scope.getUser()).toEqual({ id: "admin" });
    expect(scope.getBreadcrumbs()).toHaveLength(1);
  });
});
