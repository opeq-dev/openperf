import { createHighlighterCore, type ThemeRegistrationRaw } from "shiki/core";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";

import type { CodeLanguage } from "./types";

const languages = {
  bash: () => import("shiki/langs/bash.mjs"),
  javascript: () => import("shiki/langs/javascript.mjs"),
  json: () => import("shiki/langs/json.mjs"),
  sql: () => import("shiki/langs/sql.mjs"),
  typescript: () => import("shiki/langs/typescript.mjs"),
} satisfies Record<CodeLanguage, () => Promise<unknown>>;

const theme: ThemeRegistrationRaw = {
  name: "deft",
  colors: { "editor.foreground": "var(--fg-default)", "editor.background": "transparent" },
  settings: [
    { settings: { foreground: "var(--fg-default)" } },
    {
      scope: ["comment", "punctuation.definition.comment"],
      settings: { foreground: "var(--fg-subtle)" },
    },
    {
      scope: ["keyword", "storage", "support.type.property-name", "entity.name.tag"],
      settings: { foreground: "var(--accent-fg)" },
    },
    {
      scope: ["entity.name.command", "entity.name.function", "support.function"],
      settings: { foreground: "var(--accent-fg)" },
    },
    { scope: ["string.quoted", "string.template"], settings: { foreground: "var(--success-fg)" } },
    {
      scope: ["constant.numeric", "constant.language"],
      settings: { foreground: "var(--warning-fg)" },
    },
    {
      scope: ["constant.other.option", "variable.parameter"],
      settings: { foreground: "var(--fg-secondary)" },
    },
    {
      scope: ["punctuation", "meta.brace", "constant.character.escape"],
      settings: { foreground: "var(--fg-muted)" },
    },
  ],
};

const highlighter = createHighlighterCore({
  themes: [theme],
  engine: createJavaScriptRegexEngine({ forgiving: true }),
});

export const highlightCode = async (code: string, language: CodeLanguage) => {
  const instance = await highlighter;

  await instance.loadLanguage(await languages[language]());

  return instance.codeToTokens(code, { lang: language, theme: "deft" }).tokens;
};
