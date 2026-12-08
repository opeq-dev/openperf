import type { z } from "zod";

import type { emailEnvSchema } from "./config";

export type EmailConfig = z.input<typeof emailEnvSchema>;

export interface EmailMessage {
  html: string;
  subject: string;
  text: string;
  to: string;
}

export interface EmailSendJob {
  message: EmailMessage;
}

export type EmailSendStatus = "logged" | "sent" | "skipped";
