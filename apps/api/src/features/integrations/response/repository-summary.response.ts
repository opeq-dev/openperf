import { z } from "zod";

import { codeProviderSchema } from "../dto";

export const repositorySummaryResponse = z
  .object({
    id: z.string(),
    integrationId: z.string(),
    provider: codeProviderSchema,
    name: z.string(),
    url: z.url(),
    defaultBranch: z.string(),
  })
  .meta({ id: "RepositorySummary" });

export type RepositorySummary = z.infer<typeof repositorySummaryResponse>;
