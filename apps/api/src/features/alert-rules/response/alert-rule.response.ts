import { alertPhases, alertRuleKinds } from "@openperf/server/postgres";
import { z } from "zod";

import { dateTimeSchema } from "../../../common/schema";
import { alertComparisonDto } from "../dto";

export const alertRuleResponse = z
  .object({
    id: z.string(),
    name: z.string(),
    projectId: z.string(),
    projectName: z.string(),
    kind: z.enum(alertRuleKinds),
    environments: z.array(z.string()),
    comparison: alertComparisonDto.nullable(),
    threshold: z.number().nullable(),
    windowMinutes: z.number().int().nullable(),
    cooldownMinutes: z.number().int(),
    notifyRecovery: z.boolean(),
    enabled: z.boolean(),
    mutedUntil: dateTimeSchema.nullable(),
    phase: z.enum(alertPhases),
    lastTriggeredAt: dateTimeSchema.nullable(),
    subscribed: z.boolean(),
    subscriberCount: z.number().int(),
    integrationIds: z.array(z.string()),
    createdBy: z.object({ id: z.string(), name: z.string() }).nullable(),
    createdAt: dateTimeSchema,
    updatedAt: dateTimeSchema,
  })
  .meta({ id: "AlertRule" });

export type AlertRule = z.input<typeof alertRuleResponse>;
