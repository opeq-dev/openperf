import { z } from "zod";

import { alertEventResponse } from "./alert-event.response";
import { alertRuleResponse } from "./alert-rule.response";

export const alertRuleDetailResponse = alertRuleResponse
  .extend({
    subscribers: z.array(z.object({ id: z.string(), name: z.string(), email: z.string() })),
    events: z.array(alertEventResponse),
  })
  .meta({ id: "AlertRuleDetail" });

export type AlertRuleDetail = z.input<typeof alertRuleDetailResponse>;
