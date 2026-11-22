import { integrationStatuses } from "@openperf/server/postgres";
import { z } from "zod";

import { dateTimeSchema } from "../../../common/schema";
import { integrationProviderSchema } from "../dto";
import { integrationSettingsResponse } from "./integration-settings.response";

export const integrationSummaryResponse = z
  .object({
    id: z.string(),
    provider: integrationProviderSchema,
    name: z.string(),
    workspace: z.string().nullable(),
    status: z.enum(integrationStatuses),
    lastError: z.string().nullable(),
    lastErrorAt: dateTimeSchema.nullable(),
    lastDeliveredAt: dateTimeSchema.nullable(),
    connectedBy: z.object({ id: z.string(), name: z.string() }).nullable(),
    ruleCount: z.number().int(),
    connectedAt: dateTimeSchema,
    settings: integrationSettingsResponse,
    createdAt: dateTimeSchema,
  })
  .meta({ id: "IntegrationSummary" });
