import { buildResponseError, postJson } from "../../libs/http";
import type { Fetcher, SendAlertParams } from "../../types";
import { SLACK_PERMANENT_STATUSES, type SlackCredentials } from "./constants";
import { formatSlackMessage } from "./format-slack-message";

interface SendSlackAlertParams extends SendAlertParams<SlackCredentials> {
  fetch: Fetcher;
}

export const sendSlackAlert = async (params: SendSlackAlertParams) => {
  const response = await postJson({
    provider: "slack",
    url: params.credentials.webhookUrl,
    body: formatSlackMessage(params.message),
    fetch: params.fetch,
  });

  if (response.status >= 200 && response.status < 300) {
    return;
  }

  throw buildResponseError({
    ...response,
    provider: "slack",
    permanent: SLACK_PERMANENT_STATUSES.includes(response.status),
  });
};
