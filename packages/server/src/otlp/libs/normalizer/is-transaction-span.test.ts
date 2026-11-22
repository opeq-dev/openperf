import { describe, expect, it } from "vite-plus/test";

import { isTransactionSpan } from "./is-transaction-span";

describe("isTransactionSpan", () => {
  it.each(["web.vitals", "browser.exception"])(
    "should never treat a %s report as a transaction",
    (op) => {
      expect(isTransactionSpan({ op, kind: "server", isRoot: true, platform: "server" })).toBe(
        false,
      );
    },
  );

  it.each([
    { op: "pageload", expected: true },
    { op: "navigation", expected: true },
    { op: "http.client", expected: false },
  ])("should treat a root browser $op span as a transaction: $expected", ({ op, expected }) => {
    expect(isTransactionSpan({ op, kind: "internal", isRoot: true, platform: "browser" })).toBe(
      expected,
    );
  });

  it("should treat a root server span as a transaction", () => {
    expect(
      isTransactionSpan({ op: "function", kind: "internal", isRoot: true, platform: "server" }),
    ).toBe(true);
  });

  it.each(["server", "consumer"] as const)(
    "should treat a nested %s span as a transaction",
    (kind) => {
      expect(
        isTransactionSpan({ op: "queue.process", kind, isRoot: false, platform: "server" }),
      ).toBe(true);
    },
  );

  it("should not treat a nested client span as a transaction", () => {
    expect(isTransactionSpan({ op: "db", kind: "client", isRoot: false, platform: "server" })).toBe(
      false,
    );
  });
});
