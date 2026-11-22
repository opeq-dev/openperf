import { ClickHouseError } from "@clickhouse/client";
import { describe, expect, it } from "vite-plus/test";

import { isTransientInsertError } from "./is-transient-insert-error";
import { TableShapeError } from "./table-shape-error";

const serverError = (type: string) => new ClickHouseError({ message: "failed", code: "1", type });

describe("isTransientInsertError", () => {
  it.each([
    ["a network failure", new Error("connect ECONNREFUSED 127.0.0.1:8123")],
    ["a request timeout", new Error("Timeout error.")],
    ["an overloaded server", serverError("TOO_MANY_PARTS")],
    ["a server out of memory", serverError("MEMORY_LIMIT_EXCEEDED")],
    ["a missing table", serverError("UNKNOWN_TABLE")],
  ])("should treat %s as transient", (_, error) => {
    expect(isTransientInsertError(error)).toBe(true);
  });

  it.each([
    ["unparsable rows", serverError("CANNOT_PARSE_INPUT_ASSERTION_FAILED")],
    ["a type mismatch", serverError("TYPE_MISMATCH")],
    [
      "rows spread over too many partitions",
      new ClickHouseError({
        message: "Too many partitions for single INSERT block (more than 100).",
        code: "252",
        type: "TOO_MANY_PARTS",
      }),
    ],
    ["a server error without a type", new ClickHouseError({ message: "failed", code: "1" })],
    ["rows with unknown columns", new TableShapeError({ table: "logs", unknown: ["extra"] })],
  ])("should treat %s as a rejection", (_, error) => {
    expect(isTransientInsertError(error)).toBe(false);
  });
});
