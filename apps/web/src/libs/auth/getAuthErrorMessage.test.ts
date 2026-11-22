import { setupI18n } from "@lingui/core";
import { describe, expect, it } from "vite-plus/test";

import { getAuthErrorMessage } from "./getAuthErrorMessage";

const i18n = setupI18n({ locale: "en", messages: { en: {} } });

describe("getAuthErrorMessage", () => {
  it("should map a better-auth code to its message", () => {
    expect(getAuthErrorMessage({ code: "INVALID_OTP", message: "x" }, i18n)).toBe(
      "This code is incorrect",
    );
  });

  it("should map a code carried by a thrown error", () => {
    expect(
      getAuthErrorMessage(
        Object.assign(new Error("Slug is taken"), {
          code: "ORGANIZATION_SLUG_ALREADY_TAKEN",
        }),
        i18n,
      ),
    ).toBe("This slug is already taken");
  });

  it("should ask to wait when the auth server rate limits the request", () => {
    expect(getAuthErrorMessage({ status: 429, statusText: "Too Many Requests" }, i18n)).toBe(
      "Too many attempts. Wait a minute and try again.",
    );
  });

  it("should fall back to the API error messages for other codes", () => {
    expect(getAuthErrorMessage({ code: "RATE_LIMITED", message: "x" }, i18n)).toBe(
      "Too many requests. Try again in a moment.",
    );
  });

  it("should fall back to the generic message without exposing the raw message", () => {
    expect(getAuthErrorMessage({ code: "", message: "Raw auth text" }, i18n)).toBe(
      "Something went wrong. Try again.",
    );
  });
});
