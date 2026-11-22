import { describe, expect, it } from "vite-plus/test";

import { isSignInPath } from "./isSignInPath";

describe("isSignInPath", () => {
  it("should match every sign-in step with and without OAuth", () => {
    expect(
      ["/sign-in", "/sign-in/email", "/sign-in/code", "/oauth/sign-in", "/oauth/sign-in/code"].map(
        (path) => isSignInPath(path),
      ),
    ).toEqual([true, true, true, true, true]);
  });

  it("should not match other pages that start alike", () => {
    expect(
      ["/sign-in-help", "/oauth/consent", "/acme/sign-in"].map((path) => isSignInPath(path)),
    ).toEqual([false, false, false]);
  });
});
