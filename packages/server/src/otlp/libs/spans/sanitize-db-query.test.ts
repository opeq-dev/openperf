import { describe, expect, it } from "vite-plus/test";

import { sanitizeDbQuery } from "./sanitize-db-query";

describe("sanitizeDbQuery", () => {
  it("should replace string, numeric, hex and boolean literals with placeholders", () => {
    expect(
      sanitizeDbQuery({
        system: "postgresql",
        text: "SELECT * FROM users WHERE email = 'a@b.co' AND age > 30 AND flags = 0x1F AND active = true",
      }),
    ).toBe("SELECT * FROM users WHERE email = ? AND age > ? AND flags = ? AND active = ?");
  });

  it("should keep escaped quotes inside a single literal", () => {
    expect(
      sanitizeDbQuery({ system: "mysql", text: "SELECT 1 FROM t WHERE name = 'O''Brien'" }),
    ).toBe("SELECT ? FROM t WHERE name = ?");
  });

  it("should collapse IN lists and multi-row VALUES", () => {
    expect(
      sanitizeDbQuery({ system: "postgresql", text: "SELECT id FROM t WHERE id IN (1, 2, 3)" }),
    ).toBe("SELECT id FROM t WHERE id IN (?)");
    expect(
      sanitizeDbQuery({
        system: "postgresql",
        text: "INSERT INTO t (a, b) VALUES (1, 'x'), (2, 'y')",
      }),
    ).toBe("INSERT INTO t (a, b) VALUES (?)");
  });

  it("should leave placeholders, identifiers with digits and whitespace-only differences stable", () => {
    expect(
      sanitizeDbQuery({
        system: "postgresql",
        text: "SELECT t1.id\n  FROM orders_2024 t1 WHERE t1.id = $1 AND t1.owner = :owner AND t1.k = ?",
      }),
    ).toBe("SELECT t1.id FROM orders_2024 t1 WHERE t1.id = $1 AND t1.owner = :owner AND t1.k = ?");
  });

  it("should replace JSON values but keep keys and the command collection for mongodb", () => {
    expect(
      sanitizeDbQuery({
        system: "mongodb",
        text: '{"find":"users","filter":{"email":"a@b.co","age":{"$gt":30},"tags":["x",1]}}',
      }),
    ).toBe('{"find":"users","filter":{"email":"?","age":{"$gt":"?"},"tags":["?","?"]}}');
  });

  it("should replace a JSON string that never closes up to the end for mongodb", () => {
    expect(
      sanitizeDbQuery({
        system: "mongodb",
        text: '{"find":"users","filter":{"email":"a@b.co',
      }),
    ).toBe('{"find":"users","filter":{"email":"?"');
  });

  it("should stay fast on a long run of escaped quotes that never closes for mongodb", () => {
    const startedAt = performance.now();

    expect(sanitizeDbQuery({ system: "mongodb", text: `"${String.raw`\"`.repeat(200_000)}` })).toBe(
      '"?"',
    );
    expect(performance.now() - startedAt).toBeLessThan(500);
  });

  it("should keep redis commands untouched", () => {
    expect(sanitizeDbQuery({ system: "redis", text: "HMSET myhash field1 ?" })).toBe(
      "HMSET myhash field1 ?",
    );
  });
});
