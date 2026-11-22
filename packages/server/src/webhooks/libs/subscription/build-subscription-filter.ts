import type { WebhookEventType } from "@openperf/shared";
import { and, eq, sql } from "drizzle-orm";

import { buildTextArray, webhook } from "../../../platform/postgres";

export const buildSubscriptionFilter = (types: readonly WebhookEventType[]) =>
  and(
    eq(webhook.enabled, true),
    sql`jsonb_exists_any(${webhook.events}, ${buildTextArray(types)})`,
  );
