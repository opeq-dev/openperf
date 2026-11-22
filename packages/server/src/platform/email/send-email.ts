import type { Fetcher } from "../http";
import { EmailDeliveryError } from "./email-delivery-error";
import type { EmailConfig, EmailMessage, EmailSendStatus } from "./types";

interface SendEmailParams {
  config: EmailConfig;
  fetch?: Fetcher | undefined;
  idempotencyKey?: string;
  message: EmailMessage;
}

export const sendEmail = async (params: SendEmailParams): Promise<EmailSendStatus> => {
  if (!params.config.RESEND_API_KEY || !params.config.EMAIL_FROM) {
    return "skipped";
  }

  const response = await (params.fetch ?? fetch)("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      authorization: `Bearer ${params.config.RESEND_API_KEY}`,
      "content-type": "application/json",
      ...(params.idempotencyKey ? { "idempotency-key": params.idempotencyKey } : {}),
    },
    body: JSON.stringify({ from: params.config.EMAIL_FROM, ...params.message }),
    signal: AbortSignal.timeout(10_000),
  });

  if (!response.ok) {
    throw new EmailDeliveryError(response.status, await response.text());
  }

  return "sent";
};
