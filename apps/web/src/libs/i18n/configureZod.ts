import type { I18n } from "@lingui/core";
import { z } from "zod";

import { getZodIssueMessage } from "./getZodIssueMessage";

export const configureZod = (i18n: I18n) => {
  z.config({ customError: (issue) => getZodIssueMessage(issue, i18n) });
};
