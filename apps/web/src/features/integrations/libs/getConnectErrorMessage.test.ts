import { describe, expect, it } from "bun:test";

import { setupI18n } from "@lingui/core";

import { getConnectErrorMessage } from "./getConnectErrorMessage";

const i18n = setupI18n({ locale: "en", messages: { en: {} } });

const knownErrors = [
  "expired",
  "access_denied",
  "provider_error",
  "missing_code",
  "exchange_failed",
  "install_requested",
  "installation_forbidden",
  "missing_installation",
  "forbidden",
];

describe("getConnectErrorMessage", () => {
  it("should explain each known failure in its own words", () => {
    const messages = knownErrors.map((error) => getConnectErrorMessage({ error, i18n }));
    const fallback = getConnectErrorMessage({ error: "", i18n });
    expect(new Set(messages).size).toBe(knownErrors.length);
    expect(messages.filter((message) => message.startsWith(fallback))).toEqual([]);
  });

  it("should name an unknown failure by its code", () => {
    expect(getConnectErrorMessage({ error: "rate_limited", i18n })).toContain("rate_limited");
  });
});
