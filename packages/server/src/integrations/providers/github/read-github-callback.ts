import { readOauthCallback } from "../../libs/connect";
import type {
  CallbackQuery,
  ConnectErrorCode,
  ExchangeInstallationParams,
  OauthCallback,
} from "../../types";
import { GITHUB_INSTALLATION_ID_PATTERN } from "./constants";

export const readGithubCallback = (
  query: CallbackQuery,
): { error: ConnectErrorCode } | (ExchangeInstallationParams & OauthCallback) => {
  if (query.setup_action === "request") {
    return { error: "install_requested" };
  }

  const callback = readOauthCallback(query);

  if ("error" in callback) {
    return callback;
  }

  if (!query.installation_id || !GITHUB_INSTALLATION_ID_PATTERN.test(query.installation_id)) {
    return { error: "missing_installation" };
  }

  return { ...callback, installationId: query.installation_id };
};
