import { describe, expect, it } from "bun:test";

import {
  ATTR_DB_OPERATION_NAME,
  ATTR_DB_SYSTEM_NAME,
  ATTR_HTTP_REQUEST_METHOD,
  ATTR_MESSAGING_SYSTEM_NAME,
  ATTR_RPC_SYSTEM_NAME,
  CACHE_ATTR,
} from "@openperf/shared/attributes";

import { getClientOp } from "./get-client-op";

describe("getClientOp", () => {
  it("should prefix a gen ai operation", () => {
    expect(getClientOp({ name: "chat", values: { "gen_ai.operation.name": "chat" } })).toBe(
      "ai.chat",
    );
  });

  it.each([
    { command: "GET", expected: "cache.get" },
    { command: "hset", expected: "cache.put" },
    { command: "DEL", expected: "cache.remove" },
    { command: "PING", expected: "cache" },
  ])(
    "should classify the $command command on a cache system as $expected",
    ({ command, expected }) => {
      expect(
        getClientOp({
          name: "redis",
          values: { [ATTR_DB_SYSTEM_NAME]: "redis", [ATTR_DB_OPERATION_NAME]: command },
        }),
      ).toBe(expected);
    },
  );

  it("should read the cache command from the span name when the operation is missing", () => {
    expect(getClientOp({ name: "mget user:1 user:2", values: { "db.system": "valkey" } })).toBe(
      "cache.get",
    );
  });

  it("should treat a span with a cache hit flag as a cache span on any system", () => {
    expect(
      getClientOp({
        name: "SET",
        values: { [ATTR_DB_SYSTEM_NAME]: "postgresql", [CACHE_ATTR.hit]: false },
      }),
    ).toBe("cache.put");
  });

  it("should classify a database system as db", () => {
    expect(getClientOp({ name: "SELECT", values: { [ATTR_DB_SYSTEM_NAME]: "postgresql" } })).toBe(
      "db",
    );
  });

  it("should classify a messaging system as queue.receive", () => {
    expect(getClientOp({ name: "poll", values: { [ATTR_MESSAGING_SYSTEM_NAME]: "kafka" } })).toBe(
      "queue.receive",
    );
  });

  it("should classify an rpc system as rpc", () => {
    expect(getClientOp({ name: "Get", values: { [ATTR_RPC_SYSTEM_NAME]: "grpc" } })).toBe("rpc");
    expect(getClientOp({ name: "Get", values: { "rpc.system": "grpc" } })).toBe("rpc");
  });

  it("should classify an http request as http.client", () => {
    expect(getClientOp({ name: "GET", values: { [ATTR_HTTP_REQUEST_METHOD]: "GET" } })).toBe(
      "http.client",
    );
  });

  it("should return null when nothing identifies the client", () => {
    expect(getClientOp({ name: "work", values: {} })).toBeNull();
  });
});
