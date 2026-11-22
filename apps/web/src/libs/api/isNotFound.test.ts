import { describe, expect, it } from "vite-plus/test";

import { isNotFound } from "./isNotFound";

describe("isNotFound", () => {
  it("should detect a not found api error", () => {
    expect(isNotFound({ code: "HTTP_404", message: "missing" })).toBe(true);
  });

  it("should ignore other api errors", () => {
    expect(isNotFound({ code: "HTTP_500", message: "broken" })).toBe(false);
  });

  it("should detect a domain not found code answered with status 404", () => {
    expect(isNotFound({ code: "INTEGRATION_NOT_FOUND", message: "missing", status: 404 })).toBe(
      true,
    );
  });

  it("should not treat a not found code answered with another status as not found", () => {
    expect(isNotFound({ code: "PROJECT_NOT_FOUND", message: "missing", status: 400 })).toBe(false);
  });
});
