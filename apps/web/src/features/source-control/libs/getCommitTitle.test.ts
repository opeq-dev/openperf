import { describe, expect, it } from "bun:test";

import { getCommitTitle } from "./getCommitTitle";

describe("getCommitTitle", () => {
  it.each([
    { message: "fix: handle empty frames\n\nLonger body", expected: "fix: handle empty frames" },
    { message: "  feat: add replays  ", expected: "feat: add replays" },
    { message: "", expected: "" },
  ])("should read $expected from the commit message", ({ message, expected }) => {
    expect(getCommitTitle(message)).toBe(expected);
  });
});
