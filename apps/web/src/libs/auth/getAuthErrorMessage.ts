import type { I18n } from "@lingui/core";
import { msg } from "@lingui/core/macro";

import { getErrorMessage } from "@/libs/api";

import { authErrorMessages } from "./authErrorMessages";

const rateLimitedMessage = msg`Too many attempts. Wait a minute and try again.`;

export const getAuthErrorMessage = (error: unknown, i18n: I18n) => {
  const record = typeof error === "object" && error !== null ? error : {};
  const code = "code" in record ? record.code : null;
  const descriptor = Object.entries(authErrorMessages).find(([key]) => key === code)?.[1];

  if (descriptor) {
    return i18n._(descriptor);
  }

  return "status" in record && record.status === 429
    ? i18n._(rateLimitedMessage)
    : getErrorMessage(error, i18n);
};
