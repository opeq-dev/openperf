import type { I18n } from "@lingui/core";
import { msg } from "@lingui/core/macro";
import { sift } from "radashi";

import type { ErrorGroupDetail } from "@/libs/api";
import { formatNumber } from "@/libs/format";

export interface IssueDraft {
  description: string;
  title: string;
}

interface BuildIssueDraftParams {
  error: IssueDraftError;
  i18n: I18n;
  url: string;
}

type IssueDraftError = Pick<
  ErrorGroupDetail,
  "count" | "culprit" | "firstSeenAt" | "lastSeenAt" | "message" | "type"
>;

export const buildIssueDraft = (params: BuildIssueDraftParams): IssueDraft => {
  const ISSUE_TITLE_MAX_LENGTH = 120;
  const title = `${params.error.type}: ${params.error.message}`;
  const culprit = params.error.culprit;
  const count = formatNumber(params.error.count, params.i18n);

  const dateFormat = new Intl.DateTimeFormat(params.i18n.locale, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "UTC",
    timeZoneName: "short",
  });

  const firstSeenAt = dateFormat.format(new Date(params.error.firstSeenAt));
  const lastSeenAt = params.error.lastSeenAt
    ? dateFormat.format(new Date(params.error.lastSeenAt))
    : "—";
  const url = params.url;

  return {
    title:
      title.length > ISSUE_TITLE_MAX_LENGTH
        ? `${title.slice(0, ISSUE_TITLE_MAX_LENGTH - 1)}…`
        : title,
    description: sift([
      `**${params.error.type}**: ${params.error.message}`,
      culprit ? params.i18n._(msg`Culprit: \`${culprit}\``) : null,
      params.i18n._(msg`Events: ${count} · first seen ${firstSeenAt} · last seen ${lastSeenAt}`),
      params.i18n._(msg`OpenPerf: ${url}`),
    ]).join("\n\n"),
  };
};
