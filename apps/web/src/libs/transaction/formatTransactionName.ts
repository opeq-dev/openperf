import type { I18n } from "@lingui/core";

import { unnamedTransactionLabel } from "./constants";

export const formatTransactionName = (name: string, i18n: I18n) =>
  name || i18n._(unnamedTransactionLabel);
