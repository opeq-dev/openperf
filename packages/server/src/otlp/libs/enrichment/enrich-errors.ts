import {
  ATTR_CLIENT_ADDRESS,
  ATTR_DEVICE_MANUFACTURER,
  ATTR_DEVICE_MODEL_IDENTIFIER,
  ATTR_DEVICE_MODEL_NAME,
  ATTR_OS_NAME,
  ATTR_OS_VERSION,
  ATTR_USER_AGENT_ORIGINAL,
  OPENPERF_ATTR,
} from "@openperf/shared/attributes";

import type { NormalizedError } from "../normalizer/extract-error";
import { parseUserAgent } from "./parse-user-agent";
import type { RequestContext } from "./types";

interface FillParams {
  bag: Record<string, string>;
  key: string;
  value: null | string;
}

const fill = ({ bag, key, value }: FillParams) => {
  if (value === null || value === "") {
    return;
  }

  bag[key] ??= value;
};

interface EnrichErrorsParams {
  context: RequestContext;
  errors: NormalizedError[];
}

export const enrichErrors = ({ errors, context }: EnrichErrorsParams): NormalizedError[] =>
  errors.map((error) => {
    const attributes = { ...error.attributes };
    fill({ bag: attributes, key: ATTR_CLIENT_ADDRESS, value: context.clientAddress });
    fill({ bag: attributes, key: ATTR_USER_AGENT_ORIGINAL, value: context.userAgent });

    const userAgent = attributes[ATTR_USER_AGENT_ORIGINAL];

    if (typeof userAgent === "string") {
      const parsed = parseUserAgent(userAgent);
      fill({ bag: attributes, key: OPENPERF_ATTR.browserName, value: parsed.browser.name });
      fill({ bag: attributes, key: OPENPERF_ATTR.browserVersion, value: parsed.browser.version });
      fill({ bag: attributes, key: ATTR_OS_NAME, value: parsed.os.name });
      fill({ bag: attributes, key: ATTR_OS_VERSION, value: parsed.os.version });
      fill({ bag: attributes, key: ATTR_DEVICE_MANUFACTURER, value: parsed.device.brand });
      fill({ bag: attributes, key: ATTR_DEVICE_MODEL_NAME, value: parsed.device.family });
      fill({ bag: attributes, key: ATTR_DEVICE_MODEL_IDENTIFIER, value: parsed.device.model });
    }

    return { ...error, attributes };
  });
