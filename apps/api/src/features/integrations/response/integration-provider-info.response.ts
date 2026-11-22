import { z } from "zod";

import {
  integrationCapabilitySchema,
  integrationConnectKindSchema,
  integrationProviderSchema,
} from "../dto";

export const integrationProviderInfoResponse = z
  .object({
    provider: integrationProviderSchema,
    connect: integrationConnectKindSchema.nullable(),
    capabilities: z.array(integrationCapabilitySchema),
  })
  .meta({ id: "IntegrationProviderInfo" });
