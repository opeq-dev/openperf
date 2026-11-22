import { toneColors } from "../../constants";
import type { AlertMessage } from "../../types";

export const formatDiscordMessage = (message: AlertMessage) => ({
  username: "OpenPerf",
  allowed_mentions: { parse: [] },
  embeds: [
    {
      title: message.title,
      url: message.url,
      description: message.summary,
      color: toneColors[message.tone],
      fields: message.fields.map((field) => ({
        name: field.label,
        value: field.value || "—",
        inline: true,
      })),
      footer: { text: message.context },
    },
  ],
});
