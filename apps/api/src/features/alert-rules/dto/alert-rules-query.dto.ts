import { z } from "zod";

export const alertRulesQueryDto = z.object({
  projectId: z.string().min(1).max(64).optional(),
});

export type AlertRulesQuery = z.infer<typeof alertRulesQueryDto>;
