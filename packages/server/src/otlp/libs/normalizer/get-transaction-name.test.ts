import {
  ATTR_HTTP_REQUEST_METHOD,
  ATTR_HTTP_ROUTE,
  ATTR_URL_FULL,
} from "@openperf/shared/attributes";
import { describe, expect, it } from "vite-plus/test";

import { getTransactionName } from "./get-transaction-name";

const serverName = (values: Record<string, unknown>, name = "GET") =>
  getTransactionName({ named: true, values, name, platform: "server" });

describe("getTransactionName", () => {
  it("should prefix the route with the HTTP method", () => {
    expect(serverName({ [ATTR_HTTP_REQUEST_METHOD]: "post", [ATTR_HTTP_ROUTE]: "/cart" })).toBe(
      "POST /cart",
    );
  });

  it("should read the legacy http.method attribute", () => {
    expect(serverName({ "http.method": "GET", [ATTR_HTTP_ROUTE]: "/orders" })).toBe("GET /orders");
  });

  it("should keep the span name when there is no route", () => {
    expect(serverName({ [ATTR_HTTP_REQUEST_METHOD]: "GET" }, "GET /health")).toBe("GET /health");
  });

  it("should not repeat a method the route already starts with", () => {
    expect(
      serverName({ [ATTR_HTTP_REQUEST_METHOD]: "GET", [ATTR_HTTP_ROUTE]: "GET /orders" }),
    ).toBe("GET /orders");
  });

  it("should keep a route without a method as is", () => {
    expect(serverName({ [ATTR_HTTP_ROUTE]: "UserService/Get" })).toBe("UserService/Get");
  });

  it("should name a browser transaction after the normalized path of its full url", () => {
    expect(
      getTransactionName({
        named: true,
        values: { [ATTR_URL_FULL]: "https://shop.example.com/products/17?ref=home" },
        name: "documentLoad",
        platform: "browser",
      }),
    ).toBe("/products/:id");
  });
});
