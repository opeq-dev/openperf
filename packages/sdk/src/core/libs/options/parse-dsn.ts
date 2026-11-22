import { DSN_TOKEN_PREFIX } from "../../constants";
import type { Dsn } from "../../types";

const toUrl = (value: string) => {
  try {
    return new URL(value);
  } catch {
    return null;
  }
};

export const parseDsn = (dsn: string): Dsn => {
  const url = toUrl(dsn);

  if (
    !url ||
    !["http:", "https:"].includes(url.protocol) ||
    !url.username.startsWith(DSN_TOKEN_PREFIX)
  ) {
    throw new TypeError("Invalid OpenPerf DSN: expected https://opf_…@host");
  }

  return {
    endpoint: `${url.origin}${url.pathname.replace(/(?<!\/)\/+$/u, "")}`,
    token: url.username,
  };
};
