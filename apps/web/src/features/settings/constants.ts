import type { MessageDescriptor } from "@lingui/core";
import { msg } from "@lingui/core/macro";
import type { InboundFilter, MemberRole, WebhookEventType } from "@openperf/shared";

export const NOT_SET = "";

export const QUERY_FILTER_STARTER_PARAMS = [
  "access_token",
  "api_key",
  "apikey",
  "auth",
  "code",
  "key",
  "password",
  "secret",
  "session",
  "signature",
  "token",
];

export const inboundFilterLabels: Record<InboundFilter, MessageDescriptor> = {
  browser_extensions: msg`Browser extensions`,
  known_noise: msg`Known browser noise`,
  web_crawlers: msg`Web crawlers`,
};

export const inboundFilterDescriptions: Record<InboundFilter, MessageDescriptor> = {
  browser_extensions: msg`Drop browser errors raised inside an extension.`,
  known_noise: msg`Drop browser errors with messages known to come from extensions and in-app browsers.`,
  web_crawlers: msg`Drop everything a page sends while a crawler loads it.`,
};

export const memberRoleLabels: Record<MemberRole, MessageDescriptor> = {
  owner: msg`Owner`,
  admin: msg`Admin`,
  member: msg`Member`,
};

export const webhookEventDescriptions: Record<WebhookEventType, MessageDescriptor> = {
  "error.created": msg`An error group appears for the first time.`,
  "error.regressed": msg`A resolved error group comes back.`,
  "release.created": msg`A release is created.`,
  "release.deployed": msg`A release is deployed to an environment.`,
  "alert.firing": msg`An alert starts firing.`,
  "alert.resolved": msg`A firing alert is back to normal.`,
};
