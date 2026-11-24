import { describe, expect, it } from "bun:test";

import { describeSpan } from "./describe-span";

describe("describeSpan", () => {
  it("should group database spans by query summary before text or operation", () => {
    expect(
      describeSpan({
        op: "db",
        name: "SELECT",
        values: {
          "db.query.summary": "SELECT orders",
          "db.query.text": "SELECT * FROM orders WHERE id = $1",
          "server.address": "postgres.internal",
        },
      }),
    ).toEqual({ category: "db", description: "SELECT orders", serverAddress: "postgres.internal" });
  });

  it("should fall back to legacy statement and to operation plus collection", () => {
    expect(
      describeSpan({ op: "db", name: "x", values: { "db.statement": "SELECT ? FROM t" } })
        .description,
    ).toBe("SELECT ? FROM t");
    expect(
      describeSpan({
        op: "db",
        name: "x",
        values: { "db.operation.name": "find", "db.collection.name": "users" },
      }).description,
    ).toBe("find users");
    expect(describeSpan({ op: "db", name: "SELECT users", values: {} }).description).toBe(
      "SELECT users",
    );
  });

  it("should describe outbound http by method and normalized path with the host as server", () => {
    expect(
      describeSpan({
        op: "http.client",
        name: "POST",
        values: {
          "http.request.method": "POST",
          "url.full": "https://api.stripe.com/v1/charges/42?x=1",
        },
      }),
    ).toEqual({
      category: "http",
      description: "POST /v1/charges/:id",
      serverAddress: "api.stripe.com",
    });
  });

  it("should describe cache, queue, rpc and ai spans by their low-cardinality key", () => {
    expect(describeSpan({ op: "cache.get", name: "GET users:1", values: {} })).toMatchObject({
      category: "cache",
      description: "GET",
    });
    expect(
      describeSpan({
        op: "queue.process",
        name: "process orders",
        values: { "messaging.destination.name": "orders" },
      }),
    ).toMatchObject({ category: "queue", description: "orders" });
    expect(
      describeSpan({
        op: "rpc",
        name: "rpc",
        values: { "rpc.service": "shop.Cart", "rpc.method": "Add" },
      }).description,
    ).toBe("shop.Cart/Add");
    expect(
      describeSpan({ op: "rpc", name: "rpc", values: { "rpc.method": "shop.Cart/Add" } })
        .description,
    ).toBe("shop.Cart/Add");
    expect(describeSpan({ op: "rpc", name: "rpc call", values: {} }).description).toBe("rpc call");
    expect(
      describeSpan({ op: "ai.chat", name: "chat", values: { "gen_ai.request.model": "gpt-5" } }),
    ).toMatchObject({ category: "ai", description: "gpt-5" });
  });

  it("should leave uncategorized spans without a description", () => {
    expect(describeSpan({ op: "function", name: "render", values: {} })).toEqual({
      category: "",
      description: "",
      serverAddress: "",
    });
  });
});
