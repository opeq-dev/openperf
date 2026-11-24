import { describe, expect, it } from "bun:test";

import { isAlertProvider } from "./isAlertProvider";

describe("isAlertProvider", () => {
  it("should recognize alert providers and reject others", () => {
    expect(isAlertProvider("slack")).toBe(true);
    expect(isAlertProvider("github")).toBe(false);
    expect(isAlertProvider("unknown")).toBe(false);
  });
});
