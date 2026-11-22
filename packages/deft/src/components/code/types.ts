import type { ThemedToken } from "shiki/core";

export type CodeLanguage = "bash" | "javascript" | "json" | "sql" | "typescript";

export interface HighlightedCode {
  code: string;
  language: CodeLanguage;
  tokens: ThemedToken[][];
}
