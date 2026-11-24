import {
  ATTR_DB_OPERATION_NAME,
  ATTR_DB_SYSTEM_NAME,
  ATTR_MESSAGING_SYSTEM_NAME,
  ATTR_RPC_SYSTEM_NAME,
  CACHE_ATTR,
} from "@openperf/shared/attributes";

import { readOptionalText } from "../values";
import {
  CACHE_READ_COMMANDS,
  CACHE_REMOVE_COMMANDS,
  CACHE_SYSTEMS,
  CACHE_WRITE_COMMANDS,
  GEN_AI_ATTR,
} from "./constants";
import { readHttpMethod } from "./read-http-method";

const cacheOpOf = (command: string) => {
  if (CACHE_READ_COMMANDS.has(command)) {
    return "cache.get";
  }

  if (CACHE_WRITE_COMMANDS.has(command)) {
    return "cache.put";
  }

  return CACHE_REMOVE_COMMANDS.has(command) ? "cache.remove" : "cache";
};

interface GetClientOpParams {
  name: string;
  values: Record<string, unknown>;
}

export const getClientOp = ({ name, values }: GetClientOpParams) => {
  const aiOperation = readOptionalText(values[GEN_AI_ATTR.operationName]);

  if (aiOperation) {
    return `ai.${aiOperation}`;
  }

  const dbSystem = readOptionalText(values[ATTR_DB_SYSTEM_NAME] ?? values["db.system"]);

  if ((dbSystem && CACHE_SYSTEMS.has(dbSystem)) || values[CACHE_ATTR.hit] !== undefined) {
    const command = readOptionalText(values[ATTR_DB_OPERATION_NAME] ?? values["db.operation"]);
    return cacheOpOf((command ?? name.split(" ")[0] ?? "").toUpperCase());
  }

  if (dbSystem) {
    return "db";
  }

  if (readOptionalText(values[ATTR_MESSAGING_SYSTEM_NAME] ?? values["messaging.system"])) {
    return "queue.receive";
  }

  if (values[ATTR_RPC_SYSTEM_NAME] ?? values["rpc.system"]) {
    return "rpc";
  }

  return readHttpMethod(values) ? "http.client" : null;
};
