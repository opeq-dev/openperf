import { z } from "zod";

import type { IntegrationConfig } from "../../types";

export const telegramEnvSchema = z.object({
  TELEGRAM_BOT_TOKEN: z.string().min(1).optional(),
  TELEGRAM_BOT_USERNAME: z
    .string()
    .regex(/^\w{5,32}$/u)
    .optional(),
  TELEGRAM_WEBHOOK_SECRET: z
    .string()
    .regex(/^[\w-]{16,256}$/u)
    .optional(),
});

export type TelegramConfig = IntegrationConfig<typeof telegramEnvSchema>;
