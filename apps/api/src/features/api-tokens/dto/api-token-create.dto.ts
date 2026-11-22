import { z } from "zod";

import { apiTokenScopeSchema } from "./api-token-scope.dto";

export const apiTokenCreateDto = z
  .object({
    name: z.string().trim().min(1).max(80),
    scope: apiTokenScopeSchema.default("write"),
    expiresAt: z.iso
      .datetime()
      .refine((value) => Date.parse(value) > Date.now(), {
        message: "expiresAt must be in the future",
      })
      .nullable()
      .default(null),
  })
  .meta({ id: "ApiTokenCreate" });

export type ApiTokenCreate = z.infer<typeof apiTokenCreateDto>;
