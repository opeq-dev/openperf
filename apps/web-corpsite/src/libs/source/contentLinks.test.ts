import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vite-plus/test";

const CONTENT_DIRECTORY = join(import.meta.dirname, "../../../content/docs");

const pages = readdirSync(CONTENT_DIRECTORY, { recursive: true, withFileTypes: true })
  .filter((entry) => entry.name.endsWith(".mdx"))
  .map((entry) => {
    const file = join(entry.parentPath, entry.name);
    const text = readFileSync(file, "utf8").replaceAll(/^\s*```[\s\S]*?^\s*```/gmu, "");

    return {
      anchors: [...text.matchAll(/^\s*#{1,6}\s+(.+)$/gmu)].map(([, heading = ""]) => {
        return heading
          .trim()
          .toLowerCase()
          .replaceAll(/[^\p{L}\p{M}\p{N}\p{Pc} -]/gu, "")
          .replaceAll(" ", "-");
      }),
      file: file.slice(CONTENT_DIRECTORY.length + 1),
      links: [...text.matchAll(/(?:\]\(|href=")(\/docs[^)"\s]*)/gu)].map(([, link = ""]) => link),
      url: ["/docs"]
        .concat(
          file
            .slice(CONTENT_DIRECTORY.length + 1, -4)
            .split("/")
            .filter((segment) => !segment.startsWith("(") && segment !== "index"),
        )
        .join("/"),
    };
  });

describe("Docs content", () => {
  it("should link only to pages and headings that exist", () => {
    expect(
      pages.flatMap((page) => {
        return page.links
          .filter((link) => {
            const [url, anchor] = link.split("#");
            const target = pages.find((item) => item.url === url);

            return !target || (anchor !== undefined && !target.anchors.includes(anchor));
          })
          .map((link) => `${page.file}: ${link}`);
      }),
    ).toEqual([]);
  });
});
