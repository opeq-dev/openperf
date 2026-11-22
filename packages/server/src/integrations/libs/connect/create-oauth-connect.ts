import type {
  ConnectedChannel,
  ConnectStrategy,
  CredentialVault,
  ExchangeParams,
} from "../../types";
import { buildOauthAuthorizeUrl } from "../oauth";
import { sealChannel } from "../runtime";
import { readOauthCallback } from "./read-oauth-callback";

interface CreateOauthConnectParams<TCredentials> {
  authorizeUrl: string;
  clientId: string;
  exchange(params: ExchangeParams): Promise<ConnectedChannel<TCredentials>>;
  query?: Record<string, string>;
  scope: string;
  vault: CredentialVault<TCredentials>;
}

export const createOauthConnect = <TCredentials>(
  params: CreateOauthConnectParams<TCredentials>,
): ConnectStrategy => ({
  kind: "oauth",
  start: (start) =>
    buildOauthAuthorizeUrl({
      url: params.authorizeUrl,
      clientId: params.clientId,
      scope: params.scope,
      query: params.query ?? {},
      state: start.state,
      redirectUri: start.callbackUrl,
    }),
  callback: (callback) => {
    const result = readOauthCallback(callback.query);

    return "error" in result
      ? result
      : {
          state: result.state,
          complete: async () =>
            sealChannel(
              await params.exchange({ code: result.code, redirectUri: callback.callbackUrl }),
              params.vault,
            ),
        };
  },
});
