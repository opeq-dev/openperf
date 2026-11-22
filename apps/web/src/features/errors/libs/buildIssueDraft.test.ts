import { setupI18n } from "@lingui/core";
import { describe, expect, it } from "vite-plus/test";

import { buildIssueDraft } from "./buildIssueDraft";

const i18n = setupI18n({ locale: "en", messages: { en: {} } });

const error = {
  type: "TypeError",
  message: "Cannot read properties of undefined",
  culprit: "src/cart.ts in addItem",
  count: 12,
  firstSeenAt: "2026-09-01T00:00:00.000Z",
  lastSeenAt: "2026-09-25T00:00:00.000Z",
};

describe("buildIssueDraft", () => {
  it("should shorten a long title with an ellipsis", () => {
    const { title } = buildIssueDraft({
      i18n,
      error: { ...error, message: "x".repeat(300) },
      url: "",
    });
    expect(title).toHaveLength(120);
    expect(title.endsWith("…")).toBe(true);
  });

  it("should mention the culprit only when it is known", () => {
    expect(buildIssueDraft({ i18n, error, url: "" }).description).toContain(
      "Culprit: `src/cart.ts",
    );
    expect(
      buildIssueDraft({ i18n, error: { ...error, culprit: null }, url: "" }).description,
    ).not.toContain("Culprit");
  });

  it("should format the event count with the locale and the dates in UTC when summarizing", () => {
    expect(
      buildIssueDraft({ i18n, error: { ...error, count: 12_345 }, url: "" }).description,
    ).toMatch(/Events: 12,345 · first seen Sep 1, 2026\D+12:00 AM UTC · last seen Sep 25, 2026/u);
  });

  it("should leave the last seen date blank when no event is stored", () => {
    expect(
      buildIssueDraft({ i18n, error: { ...error, lastSeenAt: null }, url: "" }).description,
    ).toContain("last seen —");
  });
});
