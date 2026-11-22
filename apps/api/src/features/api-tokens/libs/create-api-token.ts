import { randomBytes } from "node:crypto";

import { API_TOKEN_PREFIX, hashApiToken } from "@openperf/server/access";

export const createApiToken = () => {
  const token = `${API_TOKEN_PREFIX}${randomBytes(32).toString("base64url")}`;

  return {
    token,
    tokenHash: hashApiToken(token),
    start: token.slice(0, API_TOKEN_PREFIX.length + 6),
  };
};
