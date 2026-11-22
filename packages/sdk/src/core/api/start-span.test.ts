import { describe, expect, it } from "vite-plus/test";

import { startSpan } from "./start-span";

describe("startSpan", () => {
  it("should only run the callback and return its result before init", async () => {
    const total = startSpan({ name: "sum cart" }, (span) => {
      span.setAttribute("items", 2);
      return 42;
    });
    const order = await startSpan({ name: "load order" }, () => Promise.resolve("order-1"));

    expect([total, order]).toEqual([42, "order-1"]);
  });
});
