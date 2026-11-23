import { describe, expect, it } from "vite-plus/test";

import { isFilteredParam } from "./is-filtered-param";

describe("isFilteredParam", () => {
  it.each([
    "access_token",
    "accessToken",
    "id_token",
    "api_key",
    "apiKey",
    "apikey",
    "key",
    "X-Api-Key",
    "AWSAccessKeyId",
    "X-Amz-Signature",
    "X-Amz-Credential",
    "client_secret",
    "password",
    "pwd",
    "pass",
    "PHPSESSID",
    "JSESSIONID",
    "session_id",
    "sessionId",
    "session",
    "sid",
    "sig",
    "jwt",
    "csrf_token",
    "SAMLResponse",
    "auth",
    "oauth_token",
    "Authorization",
    "code",
    "otp",
    "user%5Btoken%5D",
    "sort_key",
  ])("should filter %s by the recommended rule", (name) => {
    expect(isFilteredParam({ filteredQueryParams: null, name })).toBe(true);
  });

  it.each([
    "keyword",
    "author",
    "author_id",
    "monkey",
    "hotkey",
    "keyboard",
    "passenger",
    "compass",
    "postcode",
    "promo_code",
    "design",
    "signup",
    "sidebar",
    "state",
    "page",
    "%E0%A4%A",
  ])("should keep %s by the recommended rule", (name) => {
    expect(isFilteredParam({ filteredQueryParams: null, name })).toBe(false);
  });

  it.each([
    { name: "invite", filtered: true },
    { name: "Invite", filtered: true },
    { name: "user%5Binvite%5D", filtered: false },
    { name: "access_token", filtered: false },
  ])("should filter $name only when the project lists it: $filtered", ({ name, filtered }) => {
    expect(isFilteredParam({ filteredQueryParams: ["invite"], name })).toBe(filtered);
  });

  it("should filter nothing when the project lists no names", () => {
    expect(isFilteredParam({ filteredQueryParams: [], name: "access_token" })).toBe(false);
  });
});
