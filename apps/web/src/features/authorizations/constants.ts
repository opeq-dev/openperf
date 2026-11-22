import {
  ClaudeAI,
  CodexDark,
  CodexLight,
  OpenCodeDark,
  OpenCodeLight,
} from "@ridemountainpig/svgl-react";

import type { BrandLogoSource } from "@/components/brand-logo";

export const AUTHORIZATION_STEP_COUNT = 3;

export const clientBrandLogos: [prefix: string, logo: BrandLogoSource][] = [
  ["https://claude.ai/oauth/claude-code-client-metadata", ClaudeAI],
  ["https://opencode.ai/oauth/opencode/client.json", { dark: OpenCodeDark, light: OpenCodeLight }],
  ["https://chatgpt.com/oauth/codex/", { dark: CodexDark, light: CodexLight }],
];
