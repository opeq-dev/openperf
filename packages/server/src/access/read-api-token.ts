import { API_TOKEN_PREFIX } from "./constants";
import { readBearerToken } from "./read-bearer-token";

export const readApiToken = (authorization: null | string | undefined) => {
  const token = readBearerToken(authorization);
  return token?.startsWith(API_TOKEN_PREFIX) ? token : null;
};
