import type { ConnectedChannel, ConnectErrorCode, ExchangeInstallationParams } from "../../types";
import type { GithubClient, GithubCredentials } from "./constants";

interface ExchangeGithubInstallationParams extends ExchangeInstallationParams {
  createInstallationClient(installationId: string): Promise<GithubClient>;
  createUserClient(token: string): GithubClient;
  requestUserToken(code: string): Promise<string>;
}

export const exchangeGithubInstallation = async (
  params: ExchangeGithubInstallationParams,
): Promise<{ error: ConnectErrorCode } | ConnectedChannel<GithubCredentials>> => {
  const userClient = params.createUserClient(await params.requestUserToken(params.code));

  const installations = await userClient.paginate("GET /user/installations", { per_page: 100 });

  const account = installations.find(
    (installation) => String(installation.id) === params.installationId,
  )?.account;

  if (!account) {
    return { error: "installation_forbidden" };
  }

  const repositories = await userClient.paginate(
    "GET /user/installations/{installation_id}/repositories",
    { installation_id: Number(params.installationId), per_page: 100 },
  );

  const installed = await (
    await params.createInstallationClient(params.installationId)
  ).request("GET /installation/repositories", { per_page: 1 });

  if (
    repositories.length === 0 ||
    repositories.length !== installed.data.total_count ||
    repositories.some((repository) => !repository.permissions?.admin)
  ) {
    return { error: "installation_forbidden" };
  }

  return {
    externalId: params.installationId,
    name: "login" in account ? account.login : account.slug,
    workspace: null,
    credentials: { installationId: params.installationId },
  };
};
