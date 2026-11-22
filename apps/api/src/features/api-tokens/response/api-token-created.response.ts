import { z } from "zod";

import { apiTokenSummaryResponse } from "./api-token-summary.response";

export const apiTokenCreatedResponse = apiTokenSummaryResponse
  .extend({ token: z.string() })
  .meta({ id: "ApiTokenCreated" });

export type ApiTokenCreated = z.input<typeof apiTokenCreatedResponse>;
