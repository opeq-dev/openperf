import { createHmac } from "node:crypto";

interface SignWebhookPayloadParams {
  body: string;
  id: string;
  secret: string;
  timestamp: number;
}

export const signWebhookPayload = (params: SignWebhookPayloadParams) =>
  `v1,${createHmac("sha256", Buffer.from(params.secret.replace(/^whsec_/u, ""), "base64"))
    .update(`${params.id}.${params.timestamp}.${params.body}`)
    .digest("base64")}`;
