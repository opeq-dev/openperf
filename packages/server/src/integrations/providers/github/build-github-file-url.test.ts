import { describe, expect, it } from "vite-plus/test";

import { buildGithubFileUrl } from "./build-github-file-url";

describe("buildGithubFileUrl", () => {
  it("should point at the line of the file at the ref", () => {
    expect(
      buildGithubFileUrl({
        repositoryUrl: "https://github.com/acme/web",
        ref: "abc123",
        path: "src/orders/[id]/page.tsx",
        line: 42,
      }),
    ).toBe("https://github.com/acme/web/blob/abc123/src/orders/%5Bid%5D/page.tsx#L42");
  });

  it("should encode a ref that has characters with a meaning in a URL", () => {
    expect(
      buildGithubFileUrl({
        repositoryUrl: "https://github.com/acme/web",
        ref: "release/2026 #1?plain=1",
        path: "README.md",
        line: null,
      }),
    ).toBe("https://github.com/acme/web/blob/release/2026%20%231%3Fplain%3D1/README.md");
  });

  it("should point at the whole file without a line", () => {
    expect(
      buildGithubFileUrl({
        repositoryUrl: "https://github.com/acme/web",
        ref: "main",
        path: "README.md",
        line: null,
      }),
    ).toBe("https://github.com/acme/web/blob/main/README.md");
  });
});
