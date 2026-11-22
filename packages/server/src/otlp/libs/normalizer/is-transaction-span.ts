import type { Platform } from "@openperf/shared";

import type { SpanKind } from "../../models";
import { BROWSER_TRANSACTION_OPS, REPORT_OPS } from "./constants";

interface IsTransactionSpanParams {
  isRoot: boolean;
  kind: SpanKind;
  op: string;
  platform: Platform;
}

export const isTransactionSpan = ({ op, kind, isRoot, platform }: IsTransactionSpanParams) => {
  if (REPORT_OPS.has(op)) {
    return false;
  }

  if (platform === "browser") {
    return BROWSER_TRANSACTION_OPS.has(op);
  }

  return isRoot || kind === "server" || kind === "consumer";
};
