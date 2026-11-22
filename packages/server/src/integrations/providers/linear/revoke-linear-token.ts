import { revokeOauthToken } from "../../libs/oauth";
import type { Fetcher } from "../../types";
import { LINEAR_REVOKE_URL, type LinearCredentials } from "./constants";

interface RevokeLinearTokenParams {
  credentials: LinearCredentials;
  fetch: Fetcher;
}

export const revokeLinearToken = (params: RevokeLinearTokenParams) =>
  revokeOauthToken({
    provider: "linear",
    url: LINEAR_REVOKE_URL,
    token: params.credentials.accessToken,
    fetch: params.fetch,
  });
