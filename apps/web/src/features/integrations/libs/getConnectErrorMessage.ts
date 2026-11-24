import type { I18n } from "@lingui/core";
import { msg } from "@lingui/core/macro";

interface GetConnectErrorMessageParams {
  error: string;
  i18n: I18n;
}

export const getConnectErrorMessage = (params: GetConnectErrorMessageParams) => {
  if (params.error === "expired") {
    return params.i18n._(msg`The connection link expired. Try again.`);
  }

  if (params.error === "access_denied") {
    return params.i18n._(msg`The connection was canceled.`);
  }

  if (params.error === "provider_error") {
    return params.i18n._(msg`The service refused the connection. Try again.`);
  }

  if (params.error === "missing_code") {
    return params.i18n._(msg`The service didn't send the connection back. Try again.`);
  }

  if (params.error === "exchange_failed") {
    return params.i18n._(msg`The service didn't confirm the connection. Try again.`);
  }

  if (params.error === "install_requested") {
    return params.i18n._(
      msg`The installation is waiting for an owner of the GitHub account to approve it.`,
    );
  }

  if (params.error === "installation_forbidden") {
    return params.i18n._(
      msg`Only an admin of every repository in this GitHub installation can connect it.`,
    );
  }

  if (params.error === "missing_installation") {
    return params.i18n._(msg`GitHub didn't say which installation to connect. Try again.`);
  }

  if (params.error === "forbidden") {
    return params.i18n._(
      msg`You no longer have permission to manage this organization's integrations.`,
    );
  }

  return params.i18n._(msg`Could not connect: ${params.error}`);
};
