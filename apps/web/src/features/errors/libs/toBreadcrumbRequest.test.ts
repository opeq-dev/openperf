import { describe, expect, it } from "vite-plus/test";

import { toBreadcrumbRequest } from "./toBreadcrumbRequest";

describe("toBreadcrumbRequest", () => {
  it("should read the request, its outcome and its trace from a fetch breadcrumb", () => {
    expect(
      toBreadcrumbRequest({
        category: "fetch",
        data: {
          duration_ms: "120",
          method: "POST",
          span_id: "b7ad6b7169203331",
          status_code: 503,
          trace_id: "0af7651916cd43dd8448eb211c80319c",
          url: "https://api.shop.test/orders",
        },
      }),
    ).toEqual({
      durationMs: 120,
      host: "api.shop.test",
      method: "POST",
      path: "/orders",
      spanId: "b7ad6b7169203331",
      status: 503,
      traceId: "0af7651916cd43dd8448eb211c80319c",
    });
  });

  it("should keep a request without a response, a duration or a sampled trace", () => {
    expect(
      toBreadcrumbRequest({ category: "xhr", data: { method: "GET", url: "/search" } }),
    ).toEqual({
      durationMs: null,
      host: "",
      method: "GET",
      path: "/search",
      spanId: null,
      status: null,
      traceId: null,
    });
  });

  it("should ignore breadcrumbs that are not requests", () => {
    expect(toBreadcrumbRequest({ category: "ui.click", data: { method: "GET" } })).toBeNull();
    expect(toBreadcrumbRequest({ category: "fetch", data: {} })).toBeNull();
  });
});
