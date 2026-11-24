import { describe, expect, it } from "bun:test";

import { highlightCode } from "./highlightCode";
import type { CodeLanguage } from "./types";

describe("highlightCode", () => {
  it.each<{ code: string; language: CodeLanguage }>([
    { language: "bash", code: "echo $HOME" },
    { language: "javascript", code: "const id = 1;" },
    { language: "json", code: '{ "id": 1 }' },
    { language: "sql", code: "SELECT 1" },
    { language: "typescript", code: "const id: number = 1;" },
  ])(
    "should split $language code into tokens",
    async ({ code, language }) => {
      const tokens = await highlightCode(code, language);

      expect(tokens.flatMap((line) => line.map((token) => token.content)).join("")).toBe(code);
    },
    30_000,
  );
});
