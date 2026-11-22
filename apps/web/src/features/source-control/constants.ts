import { providerMeta } from "@/features/integrations/constants";
import { type ProviderInfo } from "@/features/integrations/types";
import { zCodeProvider } from "@/libs/api";

import type { CodeProviderId } from "./types";

export const SHORT_SHA_LENGTH = 7;

export const codeProviders: ProviderInfo<CodeProviderId>[] = zCodeProvider.options.map((id) =>
  Object.assign({ id }, providerMeta[id]),
);
