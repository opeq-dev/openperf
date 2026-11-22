import { describe, expect, it } from "vite-plus/test";

import { keepOuterLines } from "./keep-outer-lines";

const numberLines = (count: number) =>
  Array.from({ length: count }, (_, index) => `line ${index}`).join("\n");

describe("keepOuterLines", () => {
  it.each([0, 1, 5, 6])("should keep a text of %i lines whole under a limit of 6", (count) => {
    expect(keepOuterLines(numberLines(count), 6)).toBe(numberLines(count));
  });

  it.each([
    { limit: 6, kept: ["line 0", "line 1", "line 2", "line 7", "line 8", "line 9"] },
    { limit: 5, kept: ["line 0", "line 1", "line 2", "line 8", "line 9"] },
  ])(
    "should keep the first and the last lines of 10 under a limit of $limit",
    ({ limit, kept }) => {
      expect(keepOuterLines(numberLines(10), limit).split("\n")).toEqual(kept);
    },
  );

  it("should count empty lines and a trailing line break", () => {
    expect(keepOuterLines("a\n\n\n\n\n\nb\n", 4)).toBe("a\n\nb\n");
  });

  it("should keep the carriage returns of the lines it keeps", () => {
    expect(keepOuterLines("a\r\nb\r\nc\r\nd\r\ne", 2)).toBe("a\r\ne");
  });
});
