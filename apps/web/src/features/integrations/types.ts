import type { MessageDescriptor } from "@lingui/core";

import type { BrandLogoSource } from "@/components/brand-logo";
import type { IntegrationProvider } from "@/libs/api";

export interface ProviderInfo<
  Id extends IntegrationProvider = IntegrationProvider,
> extends ProviderMeta {
  id: Id;
}

export interface ProviderMeta {
  label: MessageDescriptor;
  logo: BrandLogoSource;
}
