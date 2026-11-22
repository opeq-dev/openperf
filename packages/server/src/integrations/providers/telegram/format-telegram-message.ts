import { escapeHTML } from "radashi";

import type { AlertMessage } from "../../types";
import { TELEGRAM_TEXT_LIMIT } from "./constants";

const buildText = (message: AlertMessage, fields: AlertMessage["fields"]) =>
  [
    `<b>${escapeHTML(message.title)}</b>`,
    escapeHTML(message.summary),
    "",
    ...fields.map((field) => `<b>${escapeHTML(field.label)}:</b> ${escapeHTML(field.value)}`),
    "",
    `<a href="${escapeHTML(message.url)}">Open in OpenPerf</a>`,
  ].join("\n");

export const formatTelegramMessage = (message: AlertMessage) => {
  const text = buildText(message, message.fields);

  return text.replaceAll(/<[^>]*>/gu, "").replaceAll(/&[^;]+;/gu, "&").length <= TELEGRAM_TEXT_LIMIT
    ? text
    : buildText(message, []);
};
