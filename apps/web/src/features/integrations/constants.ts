import { msg } from "@lingui/core/macro";
import {
  Discord,
  GitHubDark,
  GitHubLight,
  Linear,
  Slack,
  Telegram,
} from "@ridemountainpig/svgl-react";

import type { IntegrationProvider } from "@/libs/api";

import type { ProviderMeta } from "./types";

export const providerMeta: Record<IntegrationProvider, ProviderMeta> = {
  slack: { label: msg`Slack`, logo: Slack },
  discord: { label: msg`Discord`, logo: Discord },
  telegram: { label: msg`Telegram`, logo: Telegram },
  linear: { label: msg`Linear`, logo: Linear },
  github: { label: msg`GitHub`, logo: { dark: GitHubDark, light: GitHubLight } },
};
