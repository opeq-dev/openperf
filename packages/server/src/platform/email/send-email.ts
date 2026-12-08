import type { Fetcher } from "../http";
import { logger } from "../logging";
import { EmailDeliveryError } from "./email-delivery-error";
import type { EmailConfig, EmailMessage, EmailSendStatus } from "./types";

interface SendEmailParams {
  config: EmailConfig;
  fetch?: Fetcher | undefined;
  idempotencyKey?: string;
  message: EmailMessage;
}

const log = logger.child({ module: "email" });

export const sendEmail = async (params: SendEmailParams): Promise<EmailSendStatus> => {
  if (params.config.EMAIL_DELIVERY === "log") {
    log.warn(
      { to: params.message.to, subject: params.message.subject, text: params.message.text },
      "Wrote an email to the log because EMAIL_DELIVERY is log",
    );

    return "logged";
  }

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
