import type { I18n } from "@lingui/core";

import { HTTP_METHOD_PREFIX, opLabels } from "./constants";
import { formatTransactionName } from "./formatTransactionName";
import type { ParsedTransactionName } from "./types";

interface ParseTransactionNameParams {
  i18n: I18n;
  name: string;
  op?: string | undefined;
}

export const parseTransactionName = ({
  i18n,
  name,
  op,
}: ParseTransactionNameParams): ParsedTransactionName => {
  const http = HTTP_METHOD_PREFIX.exec(name);

  if (op === "http.server" || (!op && http)) {
    return {
      label: http?.[1] ? `http.${http[1].toLowerCase()}` : "http",
      name: http?.[2] ?? formatTransactionName(name, i18n),
    };
  }

  const opLabel = op && Object.hasOwn(opLabels, op) ? opLabels[op] : undefined;

  return {
    label: opLabel ?? op ?? null,
    name: formatTransactionName(name, i18n),
  };
};
