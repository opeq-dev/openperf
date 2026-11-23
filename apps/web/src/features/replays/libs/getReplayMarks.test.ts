import { describe, expect, it } from "vite-plus/test";

import { getReplayMarks } from "./getReplayMarks";
import { isReplayEvent } from "./isReplayEvent";

const custom = (timestamp: number, data: { payload: unknown; tag: string }) => {
  return { type: 5, timestamp, data };
};

describe("getReplayMarks", () => {
  it("should take the entry page from the first page record when the recording starts before the page loaded", () => {
    expect(
      getReplayMarks(
        [
          custom(500, { tag: "breadcrumb", payload: { category: "console", message: "boot" } }),
          { type: 4, timestamp: 1000, data: { href: "https://shop.test/products" } },
          { type: 2, timestamp: 1010, data: {} },
        ].filter((event) => isReplayEvent(event)),
      ),
    ).toEqual([
      { id: 0, kind: "console", label: "boot", level: "info", offsetMs: 0 },
      { id: 1, kind: "navigation", label: "/products", level: "info", offsetMs: 500 },
    ]);
  });

  it("should list the entry page, navigations, clicks, console lines, errors, requests and custom steps by offset", () => {
    expect(
      getReplayMarks(
        [
          { type: 4, timestamp: 1000, data: { href: "https://shop.test/products?page=2" } },
          { type: 2, timestamp: 1010, data: {} },
          custom(5000, {
            tag: "breadcrumb",
            payload: { category: "ui.click", message: "button.pay" },
          }),
          custom(6000, {
            tag: "breadcrumb",
            payload: { category: "navigation", data: { from: "/a", to: "/cart" } },
          }),
          custom(7000, {
            tag: "breadcrumb",
            payload: { category: "console", level: "warn", message: "Promo expired" },
          }),
          custom(8000, { tag: "breadcrumb", payload: { category: "auth", message: "" } }),
          custom(9000, { tag: "error", payload: { type: "TypeError", message: "x is undefined" } }),
          { type: 4, timestamp: 9500, data: { href: "https://shop.test/again" } },
          custom(9900, { tag: "unknown", payload: {} }),
          custom(10_000, {
            tag: "breadcrumb",
            payload: {
              category: "fetch",
              level: "error",
              data: {
                duration_ms: 84,
                method: "POST",
                span_id: "b7ad6b7169203331",
                status_code: 500,
                trace_id: "0af7651916cd43dd8448eb211c80319c",
                url: "https://api.shop.test/orders",
              },
            },
          }),
        ].filter((event) => isReplayEvent(event)),
      ),
    ).toEqual([
      { id: 0, kind: "navigation", label: "/products?page=2", level: "info", offsetMs: 0 },
      { id: 2, kind: "click", label: "button.pay", level: "info", offsetMs: 4000 },
      { id: 3, kind: "navigation", label: "/cart", level: "info", offsetMs: 5000 },
      { id: 4, kind: "console", label: "Promo expired", level: "warn", offsetMs: 6000 },
      { id: 5, kind: "breadcrumb", label: "auth", level: "info", offsetMs: 7000 },
      { id: 6, kind: "error", label: "TypeError: x is undefined", level: "error", offsetMs: 8000 },
      {
        id: 9,
        kind: "request",
        label: "POST /orders",
        level: "error",
        offsetMs: 9000,
        request: {
          durationMs: 84,
          host: "api.shop.test",
          method: "POST",
          path: "/orders",
          spanId: "b7ad6b7169203331",
          status: 500,
          traceId: "0af7651916cd43dd8448eb211c80319c",
        },
      },
    ]);
  });
});
