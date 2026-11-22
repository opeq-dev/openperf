import { describe, expect, it } from "vite-plus/test";

import { buildSignInHref } from "./buildSignInHref";

describe("buildSignInHref", () => {
  it("should send to the plain sign-in page from the root", () => {
    expect(buildSignInHref({ href: "/", pathname: "/", searchStr: "" })).toBe("/sign-in");
  });

  it("should remember the page to come back to after sign-in", () => {
    expect(
      buildSignInHref({ href: "/invite/abc?x=1", pathname: "/invite/abc", searchStr: "?x=1" }),
    ).toBe("/sign-in?redirect=%2Finvite%2Fabc%3Fx%3D1");
  });

  it("should keep the signed query when an OAuth page needs a session", () => {
    expect(
      buildSignInHref({
        href: "/oauth/consent?client_id=c&sig=s",
        pathname: "/oauth/consent",
        searchStr: "?client_id=c&sig=s",
      }),
    ).toBe("/oauth/sign-in?client_id=c&sig=s");
  });
});
