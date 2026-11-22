import type { CallbackQuery, ConnectErrorCode, OauthCallback } from "../../types";

export const readOauthCallback = (
  query: CallbackQuery,
): { error: ConnectErrorCode } | OauthCallback => {
  if (query.error) {
    return { error: query.error === "access_denied" ? "access_denied" : "provider_error" };
  }

  if (!query.code || !query.state) {
    return { error: "missing_code" };
  }

  return { code: query.code, state: query.state };
};
