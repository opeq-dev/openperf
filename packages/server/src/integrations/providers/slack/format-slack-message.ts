import { toneColors } from "../../constants";
import type { AlertMessage } from "../../types";

const escapeSlackText = (value: string) =>
  value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

export const formatSlackMessage = (message: AlertMessage) => ({
  text: escapeSlackText(message.title),
  attachments: [
    {
      color: `#${toneColors[message.tone].toString(16).padStart(6, "0")}`,
      blocks: [
        {
          type: "section",
          text: {
            type: "mrkdwn",
            text: `*<${message.url}|${escapeSlackText(message.title)}>*\n${escapeSlackText(message.summary)}`,
          },
        },
        {
          type: "section",
          fields: message.fields.map((field) => ({
            type: "mrkdwn",
            text: `*${escapeSlackText(field.label)}*\n${escapeSlackText(field.value)}`,
          })),
        },
        {
          type: "context",
          elements: [{ type: "mrkdwn", text: escapeSlackText(message.context) }],
        },
      ],
    },
  ],
});
