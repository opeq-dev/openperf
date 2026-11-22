import { describe, expect, it } from "vite-plus/test";

import { getExampleMarkdown } from "./getExampleMarkdown";

describe("getExampleMarkdown", () => {
  it("should return the example source as a fenced code block", () => {
    const markdown = getExampleMarkdown("button/variants");

    expect(markdown).toContain("```tsx");
    expect(markdown).toContain("export default function ButtonVariants()");
    expect(markdown).not.toContain("<Component");
  });

  it("should return example source when the path contains camelCase segments", () => {
    expect(getExampleMarkdown("menu/itemContent")).toContain(
      "export default function MenuItemContent()",
    );
  });

  it("should leave missing and invalid example paths unresolved", () => {
    expect(getExampleMarkdown("missing/example")).toBeNull();
    expect(getExampleMarkdown("../blume.config")).toBeNull();
  });
});
