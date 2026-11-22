import { describe, expect, it } from "vite-plus/test";

import { isSecretMatch } from "./is-secret-match";

describe("isSecretMatch", () => {
  it("should match the same secret", () => {
    expect(isSecretMatch({ expected: "secret-0001", received: "secret-0001" })).toBe(true);
  });

  it("should not match a different secret of the same length", () => {
    expect(isSecretMatch({ expected: "secret-0001", received: "secret-0002" })).toBe(false);
  });

  it("should not match a header sent more than once", () => {
    expect(isSecretMatch({ expected: "secret-0001", received: ["secret-0001"] })).toBe(false);
  });

  it("should not match anything when the expected secret is empty", () => {
    expect(isSecretMatch({ expected: "", received: "" })).toBe(false);
  });
});
