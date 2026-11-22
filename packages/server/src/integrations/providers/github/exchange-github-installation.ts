import { IntegrationError } from "../../integration-error";
import type { ConnectedChannel, ExchangeInstallationParams } from "../../types";
import type { GithubClient, GithubCredentials } from "./constants";

interface ExchangeGithubInstallationParams extends ExchangeInstallationParams {
  createClient(token: string): GithubClient;
  requestUserToken(code: string): Promise<string>;
}

export const exchangeGithubInstallation = async (
  params: ExchangeGithubInstallationParams,
): Promise<ConnectedChannel<GithubCredentials>> => {
  const token = await params.requestUserToken(params.code);

  const installations = await params
    .createClient(token)
    .paginate("GET /user/installations", { per_page: 100 });

  const account = installations.find(
    (installation) => String(installation.id) === params.installationId,
  )?.account;

  if (!account) {
    throw new IntegrationError("rejected", "github installation does not belong to the user");
  }

  return {
    externalId: params.installationId,
    name: "login" in account ? account.login : account.slug,
    workspace: null,
    credentials: { installationId: params.installationId },
  };
};
