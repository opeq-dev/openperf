import { z } from "zod";

export const TELEGRAM_API_ORIGIN = "https://api.telegram.org";

export const TELEGRAM_TEXT_LIMIT = 4096;

export const TELEGRAM_SECRET_HEADER = "x-telegram-bot-api-secret-token";

export const telegramCredentialsSchema = z.object({ chatId: z.string().min(1) });

export type TelegramCredentials = z.infer<typeof telegramCredentialsSchema>;

export const groupChatTypes = new Set(["group", "supergroup"]);

export const removedStatuses = new Set(["left", "kicked"]);

export const memberStatuses = new Set(["member", "administrator"]);
