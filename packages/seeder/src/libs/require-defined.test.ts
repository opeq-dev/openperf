import { describe, expect, it } from "bun:test";

import { requireDefined } from "./require-defined";

describe("requireDefined", () => {
  it("should return the value when defined", () => {
    expect(requireDefined({ id: "1" }, "missing")).toEqual({ id: "1" });
  });

  it("should throw with the given message when undefined", () => {
    expect(() => requireDefined(undefined, "Record was not created")).toThrow(
      "Record was not created",
    );
  });
});
