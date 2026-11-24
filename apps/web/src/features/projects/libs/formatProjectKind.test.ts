import { describe, expect, it } from "bun:test";

import { setupI18n } from "@lingui/core";

import { formatProjectKind } from "./formatProjectKind";

const i18n = setupI18n({ locale: "en", messages: { en: {} } });

describe("formatProjectKind", () => {
  it.each([
    { type: "js" as const, framework: "nextjs" as const, expected: "JavaScript / Web · Next.js" },
    { type: "node" as const, framework: null, expected: "Node.js" },
  ])(
    "should describe a $type project with $framework as $expected",
    ({ type, framework, expected }) => {
      expect(formatProjectKind({ i18n, project: { type, framework } })).toBe(expected);
    },
  );
});
