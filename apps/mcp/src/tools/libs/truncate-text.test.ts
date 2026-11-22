import { describe, expect, it } from "vite-plus/test";

import { TOOL_TEXT_MAX_LENGTH } from "./constants";
import { truncateText } from "./truncate-text";

describe("truncateText", () => {
  it("should keep text within the limit unchanged", () => {
    const text = "a".repeat(TOOL_TEXT_MAX_LENGTH);

    expect(truncateText(text)).toBe(text);
  });

  it("should not split a surrogate pair at the cut", () => {
    expect(truncateText(`${"a".repeat(TOOL_TEXT_MAX_LENGTH - 1)}😀tail`)).toBe(
      `${"a".repeat(TOOL_TEXT_MAX_LENGTH - 1)}… [truncated from ${TOOL_TEXT_MAX_LENGTH + 5} characters]`,
    );
  });
});
