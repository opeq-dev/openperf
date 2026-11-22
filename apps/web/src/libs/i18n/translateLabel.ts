import type { I18n } from "@lingui/core";

import type { Label } from "./types";

export const translateLabel = (label: Label, i18n: I18n) =>
  typeof label === "string" ? label : i18n._(label);
