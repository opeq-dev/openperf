import { describe, expect, it } from "bun:test";

import { isCodeProvider } from "./isCodeProvider";

describe("isCodeProvider", () => {
  it.each([
    { id: "github", expected: true },
    { id: "slack", expected: false },
    { id: "linear", expected: false },
  ])("should return $expected for $id", ({ id, expected }) => {
    expect(isCodeProvider(id)).toBe(expected);
  });
});
