import { describe, expect, it } from "vite-plus/test";

import { getErrorId } from "./get-error-id";

describe("getErrorId", () => {
  it("should return the same id when the same error is passed twice", () => {
    const error = new Error("boom");

    expect(getErrorId(error)).toBe(getErrorId(error));
  });

  it("should return different ids when errors are different objects", () => {
    expect(getErrorId(new Error("boom"))).not.toBe(getErrorId(new Error("boom")));
  });

  it("should return a new id each time when the thrown value is a primitive", () => {
    expect(getErrorId("boom")).not.toBe(getErrorId("boom"));
  });
});
