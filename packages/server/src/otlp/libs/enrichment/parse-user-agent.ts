import { capitalize } from "radashi";
import { UAParser } from "ua-parser-js";

interface UserAgentInfo {
  browser: { name: null | string; version: null | string };
  device: { brand: null | string; family: null | string; model: null | string };
  os: { name: null | string; version: null | string };
}

const empty: UserAgentInfo = {
  browser: { name: null, version: null },
  os: { name: null, version: null },
  device: { brand: null, family: null, model: null },
};

const orNull = (value: string | undefined) => (value && value.trim() ? value.trim() : null);

const shortVersion = (version: null | string) =>
  version ? version.split(".").slice(0, 3).join(".") : null;

const familyFallback = (type: null | string, osName: null | string): null | string => {
  if (type === "mobile" || type === "tablet") {
    return capitalize(type);
  }

  return osName ? "Desktop" : null;
};

export const parseUserAgent = (userAgent: null | string | undefined): UserAgentInfo => {
  const value = userAgent?.trim();

  if (!value) {
    return empty;
  }

  const result = new UAParser(value).getResult();
  const os = { name: orNull(result.os.name), version: orNull(result.os.version) };
  const model = orNull(result.device.model);
  const type = orNull(result.device.type);
  const family = model ?? familyFallback(type, os.name);

  return {
    browser: {
      name: orNull(result.browser.name),
      version: shortVersion(orNull(result.browser.version)),
    },
    os,
    device: { brand: orNull(result.device.vendor), family, model },
  };
};
