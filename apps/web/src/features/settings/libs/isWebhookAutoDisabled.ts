import { MAX_WEBHOOK_FAILURES } from "@openperf/shared";

import type { Webhook } from "@/libs/api";

export const isWebhookAutoDisabled = (webhook: Pick<Webhook, "consecutiveFailures">) =>
  webhook.consecutiveFailures >= MAX_WEBHOOK_FAILURES;
