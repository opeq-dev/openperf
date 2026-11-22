import type { MessageDescriptor } from "@lingui/core";

import type { IntegrationCapability } from "@/libs/api";

export interface IntegrationCategory {
  id: IntegrationCapability;
  title: MessageDescriptor;
}
