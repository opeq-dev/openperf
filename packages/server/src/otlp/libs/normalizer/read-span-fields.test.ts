import {
  ATTR_HTTP_REQUEST_METHOD,
  ATTR_HTTP_RESPONSE_STATUS_CODE,
  ATTR_HTTP_ROUTE,
} from "@openperf/shared/attributes";
import { describe, expect, it } from "vite-plus/test";

import { readSpanFields } from "./read-span-fields";

describe("readSpanFields", () => {
  it("should read the HTTP method, route and status code", () => {
    expect(
      readSpanFields({
        [ATTR_HTTP_REQUEST_METHOD]: "GET",
        [ATTR_HTTP_ROUTE]: "/orders",
        [ATTR_HTTP_RESPONSE_STATUS_CODE]: 200,
      }),
    ).toMatchObject({ httpMethod: "GET", httpRoute: "/orders", httpStatusCode: 200 });
  });

  it("should fall back to the legacy HTTP attributes", () => {
    expect(readSpanFields({ "http.method": "POST", "http.status_code": "503" })).toMatchObject({
      httpMethod: "POST",
      httpStatusCode: 503,
    });
  });

  it.each([-1, 0, 99, 600, 70_000])(
    "should drop the status code %s outside the HTTP range",
    (code) => {
      expect(readSpanFields({ [ATTR_HTTP_RESPONSE_STATUS_CODE]: code }).httpStatusCode).toBeNull();
    },
  );
});
