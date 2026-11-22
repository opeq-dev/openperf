import { type Platform, platforms } from "@openperf/shared";
import {
  ATTR_TELEMETRY_SDK_LANGUAGE,
  OPENPERF_ATTR,
  TELEMETRY_SDK_LANGUAGE_VALUE_WEBJS,
} from "@openperf/shared/attributes";

export const getPlatform = (values: Record<string, unknown>): Platform => {
  const source = values[OPENPERF_ATTR.source];
  const declared = platforms.find((platform) => platform === source);

  if (declared) {
    return declared;
  }

  if (values[ATTR_TELEMETRY_SDK_LANGUAGE] === TELEMETRY_SDK_LANGUAGE_VALUE_WEBJS) {
    return "browser";
  }

  return "server";
};
