import type { I18n } from "@lingui/core";
import { apiErrorCodes } from "@openperf/shared";

import { apiErrorMessages } from "./apiErrorMessages";
import { apiStatusMessages, genericErrorMessage } from "./constants";
import { isErrorResponse } from "./isErrorResponse";

export const getErrorMessage = (error: unknown, i18n: I18n) => {
  if (!isErrorResponse(error)) {
    return i18n._(genericErrorMessage);
  }

  const code = apiErrorCodes.find((candidate) => candidate === error.code);

  if (code) {
    return i18n._(apiErrorMessages[code]);
  }

  const status = Number(/^HTTP_(\d{3})$/u.exec(error.code)?.[1]);

  return i18n._(
    apiStatusMessages[status] ??
      (status >= 500 ? apiStatusMessages[500] : undefined) ??
      genericErrorMessage,
  );
};
