import { ATTR_USER_EMAIL, ATTR_USER_ID } from "@openperf/shared/attributes";

import type { SpanCommon, SpanDraft } from "./types";

interface CreateSpanDraftParams {
  common: SpanCommon;
  span: Partial<Pick<SpanDraft, "attributes" | "events" | "status" | "statusMessage">> &
    Pick<SpanDraft, "endMs" | "kind" | "name" | "parentSpanId" | "spanId" | "startMs">;
}

export const createSpanDraft = ({ common, span }: CreateSpanDraftParams): SpanDraft => ({
  status: "unset",
  statusMessage: null,
  events: [],
  ...span,
  attributes: {
    ...span.attributes,
    ...(common.user
      ? { [ATTR_USER_ID]: common.user.id, [ATTR_USER_EMAIL]: common.user.email }
      : {}),
  },
  traceId: common.traceId,
  resource: common.resource,
});
