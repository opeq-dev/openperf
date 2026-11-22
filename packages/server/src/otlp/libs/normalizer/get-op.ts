import type { Platform } from "@openperf/shared";
import { OPENPERF_ATTR } from "@openperf/shared/attributes";

import type { SpanKind } from "../../models";
import { readOptionalText } from "../values";
import { DOCUMENT_LOAD_SPAN_NAME } from "./constants";
import { getClientOp } from "./get-client-op";
import { readHttpMethod } from "./read-http-method";

interface GetOpParams {
  kind: SpanKind;
  name: string;
  platform: Platform;
  values: Record<string, unknown>;
}

export const getOp = ({ name, kind, values, platform }: GetOpParams) => {
  const explicit = readOptionalText(values[OPENPERF_ATTR.op]);

  if (explicit) {
    return explicit;
  }

  if (platform === "browser" && name === DOCUMENT_LOAD_SPAN_NAME) {
    return "pageload";
  }

  if (kind === "server") {
    const hasHttp = Boolean(readHttpMethod(values));
    return hasHttp ? "http.server" : "rpc.server";
  }

  if (kind === "producer") {
    return "queue.publish";
  }

  if (kind === "consumer") {
    return "queue.process";
  }

  const client = kind === "client" ? getClientOp({ name, values }) : null;
  return client ?? (platform === "browser" ? "browser" : "function");
};
