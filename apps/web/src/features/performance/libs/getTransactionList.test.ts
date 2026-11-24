import { describe, expect, it } from "bun:test";

import { getTransactionList } from "./getTransactionList";

describe("getTransactionList", () => {
  it.each(["mobile", "unknown"] as const)(
    "should list %s transactions with the backend ones",
    (platform) => {
      expect(getTransactionList(platform)).toBe(getTransactionList("server"));
    },
  );

  it("should list browser transactions as page loads", () => {
    expect(getTransactionList("browser")).not.toBe(getTransactionList("server"));
  });
});
