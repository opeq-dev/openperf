import { z } from "zod";

import type { InboundEvent } from "../../types";
import {
  groupChatTypes,
  memberStatuses,
  removedStatuses,
  type TelegramCredentials,
} from "./constants";
import { parseTelegramStartCommand } from "./parse-telegram-start-command";

const chatSchema = z.looseObject({
  id: z.number(),
  type: z.string(),
  title: z.string().optional(),
});

const updateSchema = z.looseObject({
  message: z
    .looseObject({
      chat: chatSchema,
      text: z.string().optional(),
      migrate_to_chat_id: z.number().optional(),
    })
    .optional(),
  my_chat_member: z
    .looseObject({
      chat: chatSchema,
      new_chat_member: z.looseObject({ status: z.string() }),
    })
    .optional(),
});

export const readTelegramUpdate = (body: unknown): InboundEvent<TelegramCredentials> | null => {
  const update = updateSchema.safeParse(body);
  const message = update.data?.message;
  const member = update.data?.my_chat_member;
  const token = parseTelegramStartCommand(message?.text);

  if (message && token && groupChatTypes.has(message.chat.type)) {
    return {
      type: "connect",
      token,
      channel: {
        externalId: String(message.chat.id),
        name: message.chat.title ?? "Telegram chat",
        workspace: null,
        credentials: { chatId: String(message.chat.id) },
      },
      reply: (organizationName) => ({
        method: "sendMessage",
        chat_id: message.chat.id,
        text:
          organizationName === null
            ? "This link has expired. Create a new one in OpenPerf."
            : `Connected to ${organizationName}. Alerts routed to this chat will arrive here.`,
      }),
    };
  }

  if (message?.migrate_to_chat_id) {
    return {
      type: "migrate",
      fromExternalId: String(message.chat.id),
      toExternalId: String(message.migrate_to_chat_id),
      credentials: { chatId: String(message.migrate_to_chat_id) },
    };
  }

  if (member && removedStatuses.has(member.new_chat_member.status)) {
    return {
      type: "status",
      externalId: String(member.chat.id),
      error: "The bot was removed from the chat",
    };
  }

  if (member && memberStatuses.has(member.new_chat_member.status)) {
    return { type: "status", externalId: String(member.chat.id), error: null };
  }

  return null;
};
