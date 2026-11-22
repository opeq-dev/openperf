import type { I18n } from "@lingui/core";
import { msg } from "@lingui/core/macro";

export const getSocialSignInErrorMessage = (code: string, i18n: I18n) => {
  if (!code || code === "access_denied") {
    return "";
  }

  return i18n._(
    code === "account_not_linked" || code === "unable_to_link_account"
      ? msg`An account with this email already exists. Sign in with an email code first.`
      : msg`Couldn't sign in. Try again or choose another way.`,
  );
};
