import { ATTR_HTTP_REQUEST_METHOD, OPENPERF_ATTR } from "@openperf/shared/attributes";
import { describe, expect, it } from "vite-plus/test";

import { getOp } from "./get-op";

describe("getOp", () => {
  it("should prefer an explicit op attribute", () => {
    expect(
      getOp({
        name: "GET /",
        kind: "server",
        platform: "server",
        values: { [OPENPERF_ATTR.op]: "custom" },
      }),
    ).toBe("custom");
  });

  it("should classify a browser document load as pageload", () => {
    expect(getOp({ name: "documentLoad", kind: "internal", platform: "browser", values: {} })).toBe(
      "pageload",
    );
  });

  it("should not treat a server document load span as pageload", () => {
    expect(getOp({ name: "documentLoad", kind: "internal", platform: "server", values: {} })).toBe(
      "function",
    );
  });

  it("should classify a server span with an http method as http.server", () => {
    expect(
      getOp({
        name: "GET /",
        kind: "server",
        platform: "server",
        values: { [ATTR_HTTP_REQUEST_METHOD]: "GET" },
      }),
    ).toBe("http.server");
  });

  it("should classify a server span without http as rpc.server", () => {
    expect(getOp({ name: "Get", kind: "server", platform: "server", values: {} })).toBe(
      "rpc.server",
    );
  });

  it.each([
    { kind: "producer", expected: "queue.publish" },
    { kind: "consumer", expected: "queue.process" },
  ] as const)("should classify a $kind span as $expected", ({ kind, expected }) => {
    expect(getOp({ name: "orders", kind, platform: "server", values: {} })).toBe(expected);
  });

  it("should use the client classification for a client span", () => {
    expect(
      getOp({
        name: "SELECT",
        kind: "client",
        platform: "server",
        values: { "db.system": "mysql" },
      }),
    ).toBe("db");
  });

  it("should fall back by platform when a client span is not recognised", () => {
    expect(getOp({ name: "x", kind: "client", platform: "browser", values: {} })).toBe("browser");
    expect(getOp({ name: "x", kind: "client", platform: "server", values: {} })).toBe("function");
  });

  it("should not classify an internal span with database attributes as db", () => {
    expect(
      getOp({ name: "q", kind: "internal", platform: "server", values: { "db.system": "mysql" } }),
    ).toBe("function");
  });
});
