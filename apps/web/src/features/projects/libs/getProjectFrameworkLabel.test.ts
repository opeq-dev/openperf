import { describe, expect, it } from "bun:test";

import { createI18n } from "@/libs/i18n";

import { getProjectFrameworkLabel } from "./getProjectFrameworkLabel";

describe("getProjectFrameworkLabel", () => {
  it.each([
    { framework: "other" as const, expected: "Другое" },
    { framework: "nextjs" as const, expected: "Next.js" },
  ])("should label $framework as $expected in Russian", async ({ framework, expected }) => {
    expect(getProjectFrameworkLabel(framework, await createI18n("ru"))).toBe(expected);
  });
});
