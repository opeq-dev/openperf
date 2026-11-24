import { describe, expect, it } from "bun:test";

import { setupI18n } from "@lingui/core";

import { getSocialSignInErrorMessage } from "./getSocialSignInErrorMessage";

const i18n = setupI18n({ locale: "en", messages: { en: {} } });

describe("getSocialSignInErrorMessage", () => {
  it.each(["", "access_denied"])("should stay silent for the code %p", (code) => {
    expect(getSocialSignInErrorMessage(code, i18n)).toBe("");
  });

  it("should point to the email sign-in when the account cannot be linked", () => {
    const linking = ["account_not_linked", "unable_to_link_account"].map((code) =>
      getSocialSignInErrorMessage(code, i18n),
    );
    expect(new Set(linking).size).toBe(1);
    expect(linking[0]).not.toBe(getSocialSignInErrorMessage("server_error", i18n));
  });

  it("should show a generic message for any other code", () => {
    expect(getSocialSignInErrorMessage("server_error", i18n)).not.toBe("");
  });
});
