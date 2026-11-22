import { describe, expect, it } from "vite-plus/test";

import { readGithubCallback } from "./read-github-callback";

const query = { code: "code", state: "state-token", installation_id: "42" };

describe("readGithubCallback", () => {
  it("should read the installation with the code and the state", () => {
    expect(readGithubCallback(query)).toEqual({
      code: "code",
      state: "state-token",
      installationId: "42",
    });
  });

  it("should report an installation waiting for an organization owner", () => {
    expect(readGithubCallback({ ...query, setup_action: "request" })).toEqual({
      error: "install_requested",
    });
  });

  it("should report a callback without a numeric installation", () => {
    expect(readGithubCallback({ ...query, installation_id: "abc" })).toEqual({
      error: "missing_installation",
    });
    expect(readGithubCallback({ code: "code", state: "state-token" })).toEqual({
      error: "missing_installation",
    });
  });
});
