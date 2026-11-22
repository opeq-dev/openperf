import { z } from "zod";

import { openSecret } from "../../../platform/secrets";

interface OpenWebhookSecretParams {
  key: string;
  sealed: string;
}

export const openWebhookSecret = (params: OpenWebhookSecretParams) =>
  z.object({ secret: z.string() }).parse(openSecret(params)).secret;
