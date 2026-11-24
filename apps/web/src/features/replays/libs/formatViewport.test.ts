import { describe, expect, it } from "bun:test";

import { setupI18n } from "@lingui/core";

import { formatViewport } from "./formatViewport";

describe("formatViewport", () => {
  it("should show the size without digit grouping", () => {
    expect(
      formatViewport(
        { width: 1920, height: 1080 },
        setupI18n({ locale: "en", messages: { en: {} } }),
      ),
    ).toBe("1920 × 1080");
  });
});
