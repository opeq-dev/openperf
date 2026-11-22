import { describe, expect, it } from "vite-plus/test";

import { isUniqueViolation } from "./is-unique-violation";

describe("isUniqueViolation", () => {
  it("should detect a unique violation wrapped by the query layer", () => {
    expect(
      isUniqueViolation(
        new Error("Failed query", {
          cause: Object.assign(new Error("duplicate"), { errno: "23505" }),
        }),
      ),
    ).toBe(true);
  });

  it("should ignore other database errors", () => {
    expect(isUniqueViolation(Object.assign(new Error("deadlock"), { errno: "40P01" }))).toBe(false);
  });
});
