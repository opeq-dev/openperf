import { RequestError } from "@octokit/request-error";
import { describe, expect, it } from "vite-plus/test";

import { toGithubIntegrationError } from "./to-github-integration-error";

const NOW = Date.parse("2026-01-01T00:00:00Z");

interface BuildErrorParams {
  headers?: Record<string, string>;
  status: number;
  url?: string;
}

const buildError = ({
  status,
  headers = {},
  url = "https://api.github.com/repos/acme/web",
}: BuildErrorParams) =>
  new RequestError("failed", status, {
    request: { method: "GET", url, headers: {} },
    response: { status, url, headers, data: {} },
  });

describe("toGithubIntegrationError", () => {
  it.each([
    { status: 401, kind: "permanent" },
    { status: 403, kind: "rejected" },
    { status: 422, kind: "rejected" },
    { status: 500, kind: "retryable" },
  ])("should mark a $status response as $kind", ({ status, kind }) => {
    expect(toGithubIntegrationError(buildError({ status }), NOW)).toMatchObject({ kind });
  });

  it("should flag the integration when GitHub refuses an installation token", () => {
    expect(
      toGithubIntegrationError(
        buildError({
          status: 404,
          url: "https://api.github.com/app/installations/42/access_tokens",
        }),
        NOW,
      ),
    ).toMatchObject({ kind: "permanent" });
  });

  it.each([500, 502, 503])(
    "should allow retrying when the installation token endpoint returns %s",
    (status) => {
      expect(
        toGithubIntegrationError(
          buildError({ status, url: "https://api.github.com/app/installations/42/access_tokens" }),
          NOW,
        ),
      ).toMatchObject({ kind: "retryable" });
    },
  );

  it("should wait until the rate limit resets when the quota is spent", () => {
    expect(
      toGithubIntegrationError(
        buildError({
          status: 403,
          headers: { "x-ratelimit-remaining": "0", "x-ratelimit-reset": String(NOW / 1000 + 90) },
        }),
        NOW,
      ),
    ).toMatchObject({ kind: "rate_limited", retryAfterSeconds: 90 });
  });

  it("should wait as long as GitHub asks after a secondary rate limit", () => {
    expect(
      toGithubIntegrationError(buildError({ status: 429, headers: { "retry-after": "12" } }), NOW),
    ).toMatchObject({
      kind: "rate_limited",
      retryAfterSeconds: 12,
    });
  });

  it("should keep errors that do not come from GitHub", () => {
    const error = new Error("boom");
    expect(toGithubIntegrationError(error, NOW)).toBe(error);
  });
});
