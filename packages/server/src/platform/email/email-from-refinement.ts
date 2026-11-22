import type { EmailConfig } from "./types";

export const emailFromRefinement: [
  (value: EmailConfig) => boolean,
  { message: string; path: string[] },
] = [
  (value) => !value.RESEND_API_KEY || Boolean(value.EMAIL_FROM),
  { message: "EMAIL_FROM is required when RESEND_API_KEY is set", path: ["EMAIL_FROM"] },
];
