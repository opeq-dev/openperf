import { describe, expect, it } from "bun:test";

import { getVisibleWaterfallRows } from "./getVisibleWaterfallRows";

describe("getVisibleWaterfallRows", () => {
  it("should return visible rows in document order", () => {
    const rows = ["a", "b", "c"].map((id) => {
      const element = document.createElement("div");
      element.id = id;
      document.body.append(element);

      return { element, id };
    });
    const hidden = rows[1];

    if (!hidden) {
      throw new Error("Expected a hidden waterfall row");
    }

    hidden.element.style.display = "none";
    const registry = new Map(rows.toReversed().map((row) => [row.id, row.element] as const));

    expect(getVisibleWaterfallRows(registry).map((row) => row.id)).toEqual(["a", "c"]);
  });

  it("should keep the registration order in a document without a window", () => {
    const windowless = document.implementation.createHTMLDocument();
    const rows = ["a", "b"].map((id) => {
      const element = windowless.createElement("div");
      windowless.body.append(element);

      return [id, element] as const;
    });

    expect(getVisibleWaterfallRows(new Map(rows.toReversed())).map((row) => row.id)).toEqual([
      "b",
      "a",
    ]);
  });
});
