import { DrizzleQueryError } from "drizzle-orm";
import { stdSerializers } from "pino";
import { describe, expect, it } from "vite-plus/test";

import { redactQueryValues } from "./redact-query-values";

const createQueryError = (params: unknown[]) => {
  return new DrizzleQueryError(
    'insert into "users" ("email") values ($1)',
    params,
    new Error("duplicate key value violates unique constraint"),
  );
};

const serialize = (error: Error) => {
  return JSON.stringify(redactQueryValues(stdSerializers.err(error)), (key, value: unknown) => {
    return key === "params" ? undefined : value;
  });
};

describe("redactQueryValues", () => {
  it("should hide the query values and keep the query and its cause", () => {
    const { message, stack } = redactQueryValues(
      stdSerializers.err(createQueryError(["ada@example.com"])),
    );

    expect(message).toBe(
      'Failed query: insert into "users" ("email") values ($1)\nparams: [REDACTED]: duplicate key value violates unique constraint',
    );
    expect(stack).toContain("params: [REDACTED]\n");
    expect(stack).not.toContain("ada@example.com");
  });

  it.each([
    [
      "wrapped as a cause",
      new Error("Sign-up failed", { cause: createQueryError(["ada@example.com"]) }),
    ],
    [
      "collected in an aggregate error",
      new AggregateError([createQueryError(["ada@example.com"])], "Batch failed"),
    ],
    [
      "caused by a query whose values start with the same text",
      new DrizzleQueryError(
        "select $1, $2",
        ["ada@example.com", "grace@example.com"],
        createQueryError(["ada@example.com"]),
      ),
    ],
  ])("should hide the values of a failed query %s", (_case, error) => {
    expect(serialize(error)).toContain("params: [REDACTED]");
    expect(serialize(error)).not.toContain("@example.com");
  });

  it("should keep an error without a failed query unchanged", () => {
    const error = stdSerializers.err(new Error("Redis is down\nparams: none"));

    expect(redactQueryValues(error)).toEqual(error);
  });
});
