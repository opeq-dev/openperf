import { describe, expect, it } from "vite-plus/test";

import { isGitRef } from "./is-git-ref";

describe("isGitRef", () => {
  it.each([
    "a1b2c3d9e8f7a6b5c4d3e2f1a0b9c8d7e6f5a4b3",
    "a1b2c3d",
    "main",
    "v1.2.3",
    "release/2026-09",
    "renovate/@scope/pkg-1.x",
    "feature/foo+bar",
    "fix#42",
  ])("should accept %s", (ref) => {
    expect(isGitRef(ref)).toBe(true);
  });

  it.each([
    ["a commit range", "main...feature"],
    ["a parent path", "../main"],
    ["a path inside a commit", "main:src/index.ts"],
    ["a query string", "main?ref=other"],
    ["a space", "main feature"],
    ["a line break", "main\nfeature"],
    ["a leading dash", "-main"],
    ["an ancestor", "HEAD~5"],
    ["a parent commit", "main^"],
    ["a reflog entry", "main@{1}"],
    ["nothing", ""],
    ["more than 255 characters", "a".repeat(256)],
  ])("should refuse a ref with %s", (_, ref) => {
    expect(isGitRef(ref)).toBe(false);
  });
});
