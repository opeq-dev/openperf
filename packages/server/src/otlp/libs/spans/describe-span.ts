import {
  ATTR_DB_COLLECTION_NAME,
  ATTR_DB_OPERATION_NAME,
  ATTR_DB_QUERY_SUMMARY,
  ATTR_DB_QUERY_TEXT,
  ATTR_MESSAGING_DESTINATION_NAME,
  ATTR_MESSAGING_DESTINATION_TEMPLATE,
  ATTR_RPC_METHOD,
  ATTR_SERVER_ADDRESS,
  ATTR_URL_FULL,
  ATTR_URL_PATH,
  ATTR_URL_TEMPLATE,
} from "@openperf/shared/attributes";
import { selectFirst, sift } from "radashi";

import { GEN_AI_ATTR } from "../normalizer/constants";
import { normalizeUrlPath } from "../normalizer/normalize-url-path";
import { readHttpMethod } from "../normalizer/read-http-method";
import { readOptionalText } from "../values";
import { DESCRIPTION_MAX_LENGTH } from "./constants";
import { readHost } from "./read-host";

const categoryByPrefix: Record<string, string> = {
  db: "db",
  cache: "cache",
  queue: "queue",
  rpc: "rpc",
  ai: "ai",
};

const toCategory = (op: string) =>
  op === "http.client" ? "http" : (categoryByPrefix[op.split(".")[0] ?? ""] ?? "");

type Values = Record<string, unknown>;

const text = (values: Values, ...keys: string[]) =>
  selectFirst(keys, (key) => readOptionalText(values[key])) ?? null;

const describeDb = (values: Values, name: string) => {
  const operation = text(values, ATTR_DB_OPERATION_NAME, "db.operation");
  const collection = text(values, ATTR_DB_COLLECTION_NAME, "db.sql.table");

  return (
    text(values, ATTR_DB_QUERY_SUMMARY, ATTR_DB_QUERY_TEXT, "db.statement") ??
    (operation && collection ? `${operation} ${collection}` : name)
  );
};

const describeHttp = (values: Values, name: string) => {
  const url = text(values, ATTR_URL_FULL, "http.url", ATTR_URL_PATH);
  const path = text(values, ATTR_URL_TEMPLATE) ?? (url ? normalizeUrlPath(url) : null);
  const method = readHttpMethod(values);
  return path ? sift([method, path]).join(" ") : name;
};

const describeRpc = (values: Values, name: string) => {
  const method = text(values, ATTR_RPC_METHOD);
  const service = text(values, "rpc.service");

  if (method && service && !method.includes("/")) {
    return `${service}/${method}`;
  }

  return method ?? name;
};

const describers: Record<string, (values: Values, name: string) => string> = {
  db: describeDb,
  cache: (values, name) => text(values, ATTR_DB_OPERATION_NAME) ?? name.split(" ")[0] ?? name,
  http: describeHttp,
  queue: (values, name) =>
    text(values, ATTR_MESSAGING_DESTINATION_TEMPLATE, ATTR_MESSAGING_DESTINATION_NAME) ?? name,
  rpc: describeRpc,
  ai: (values, name) => text(values, GEN_AI_ATTR.requestModel) ?? name,
};

interface DescribeSpanParams {
  name: string;
  op: string;
  values: Values;
}

export const describeSpan = ({ op, name, values }: DescribeSpanParams) => {
  const category = toCategory(op);

  return {
    category,
    description: (describers[category]?.(values, name) ?? "").slice(0, DESCRIPTION_MAX_LENGTH),
    serverAddress:
      text(values, ATTR_SERVER_ADDRESS, "net.peer.name") ??
      readHost(text(values, ATTR_URL_FULL, "http.url")) ??
      "",
  };
};
