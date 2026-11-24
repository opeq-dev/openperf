import {
  ATTR_HTTP_REQUEST_METHOD,
  ATTR_HTTP_RESPONSE_STATUS_CODE,
  ATTR_HTTP_ROUTE,
  ATTR_USER_ID,
} from "@openperf/shared/attributes";
import { describe, expect, it } from "vite-plus/test";

import { readSpanFields } from "./read-span-fields";

const read = (attributes: Record<string, unknown>, userId: null | string = null) => {
  return readSpanFields({ attributes, resource: { userId } });
};

describe("readSpanFields", () => {
  it("should take the user from the resource when the span names none", () => {
    expect(read({}, "u-resource").userId).toBe("u-resource");
  });

  it("should prefer the span's own user over the resource's", () => {
    expect(read({ [ATTR_USER_ID]: "u-span" }, "u-resource").userId).toBe("u-span");
  });

  it("should read the HTTP method, route and status code", () => {
    expect(
      read({
        [ATTR_HTTP_REQUEST_METHOD]: "GET",
        [ATTR_HTTP_ROUTE]: "/orders",
        [ATTR_HTTP_RESPONSE_STATUS_CODE]: 200,
      }),
    ).toMatchObject({ httpMethod: "GET", httpRoute: "/orders", httpStatusCode: 200 });
  });

  it("should fall back to the legacy HTTP attributes", () => {
    expect(read({ "http.method": "POST", "http.status_code": "503" })).toMatchObject({
      httpMethod: "POST",
      httpStatusCode: 503,
    });
  });

  it.each([-1, 0, 99, 600, 70_000])(
    "should drop the status code %s outside the HTTP range",
    (code) => {
      expect(read({ [ATTR_HTTP_RESPONSE_STATUS_CODE]: code }).httpStatusCode).toBeNull();
    },
  );
});
