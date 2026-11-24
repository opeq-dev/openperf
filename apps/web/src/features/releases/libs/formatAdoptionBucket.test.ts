import { describe, expect, it } from "bun:test";

import { setupI18n } from "@lingui/core";

import { formatAdoptionBucket } from "./formatAdoptionBucket";

describe("formatAdoptionBucket", () => {
  it("should describe the hours the bucket covers after the release", () => {
    expect(
      formatAdoptionBucket({ hour: 8, i18n: setupI18n({ locale: "en", messages: { en: {} } }) }),
    ).toBe("8–12 hr after release");
  });
});
