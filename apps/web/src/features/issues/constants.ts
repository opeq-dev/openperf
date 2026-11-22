import { providerMeta } from "@/features/integrations/constants";
import { type ProviderInfo } from "@/features/integrations/types";
import { zIssueProvider } from "@/libs/api";

import type { IssueProviderId } from "./types";

export const issueProviders: ProviderInfo<IssueProviderId>[] = zIssueProvider.options.map((id) =>
  Object.assign({ id }, providerMeta[id]),
);
