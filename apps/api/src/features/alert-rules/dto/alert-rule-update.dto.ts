import { z } from "zod";

import { alertRuleCreateDto } from "./alert-rule-create.dto";

export const alertRuleUpdateDto = alertRuleCreateDto
  .omit({ projectId: true })
  .partial()
  .extend({ mutedUntil: z.iso.datetime().nullable().optional() })
  .meta({ id: "AlertRuleUpdate" });

export type AlertRuleUpdate = z.infer<typeof alertRuleUpdateDto>;
