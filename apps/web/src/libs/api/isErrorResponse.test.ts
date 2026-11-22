import { describe, expect, it } from "vite-plus/test";

import { isErrorResponse } from "./isErrorResponse";

describe("isErrorResponse", () => {
  it("should accept an api error body", () => {
    expect(
      isErrorResponse({ code: "HTTP_404", message: "Not found", details: null, requestId: "1" }),
    ).toBe(true);
  });

  it.each([
    null,
    undefined,
    "HTTP_404",
    new Error("boom"),
    { code: "HTTP_404" },
    { code: 404, message: "x" },
  ])("should reject %o", (value) => {
    expect(isErrorResponse(value)).toBe(false);
  });
});
