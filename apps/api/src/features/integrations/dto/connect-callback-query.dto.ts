import { z } from "zod";

export const connectCallbackQueryDto = z.record(z.string(), z.string().max(512));

export type ConnectCallbackQuery = z.infer<typeof connectCallbackQueryDto>;
