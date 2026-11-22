import { sealSecret } from "../../../platform/secrets";

interface SealWebhookSecretParams {
  key: string;
  secret: string;
}

export const sealWebhookSecret = (params: SealWebhookSecretParams) =>
  sealSecret({ key: params.key, value: { secret: params.secret } });
