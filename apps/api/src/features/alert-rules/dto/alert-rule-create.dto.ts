import { alertRuleKinds } from "@openperf/server/postgres";
import { z } from "zod";

import { alertComparisonDto } from "./alert-comparison.dto";

export const alertRuleCreateDto = z
  .object({
    projectId: z.string().min(1).max(64),
    name: z.string().trim().min(1).max(120),
    kind: z.enum(alertRuleKinds),
    environments: z.array(z.string().trim().min(1).max(200)).max(50).optional(),
    comparison: alertComparisonDto.nullable().optional(),
    threshold: z.number().min(0).max(1_000_000_000).nullable().optional(),
    windowMinutes: z.number().int().min(1).max(1440).nullable().optional(),
    cooldownMinutes: z.number().int().min(0).max(1440).optional(),
    notifyRecovery: z.boolean().optional(),
    enabled: z.boolean().optional(),
    integrationIds: z.array(z.string().min(1).max(64)).max(20).optional(),
    subscriberIds: z.array(z.string().min(1).max(64)).max(200).optional(),
  })
  .meta({ id: "AlertRuleCreate" });

export type AlertRuleCreate = z.infer<typeof alertRuleCreateDto>;
