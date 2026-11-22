import { z } from "zod";

export const SLACK_AUTHORIZE_URL = "https://slack.com/oauth/v2/authorize";

export const SLACK_TOKEN_URL = "https://slack.com/api/oauth.v2.access";

export const SLACK_WEBHOOK_PREFIX = "https://hooks.slack.com/";

export const SLACK_PERMANENT_STATUSES: readonly number[] = [403, 404, 410];

export const slackCredentialsSchema = z.object({
  webhookUrl: z.url().refine((url) => url.startsWith(SLACK_WEBHOOK_PREFIX)),
});

export type SlackCredentials = z.infer<typeof slackCredentialsSchema>;
