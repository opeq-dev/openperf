import { describe, expect, it } from "vite-plus/test";

import { listStackItems } from "./listStackItems";

const stack = [
  "Error: checkout failed",
  "    at pay (/app/src/pay.ts:2:1)",
  "    at next (/app/node_modules/express/index.js:1:1)",
  "Caused by: TypeError: bad total",
  "    at total (/app/src/total.ts:1:1)",
  "Caused by: RangeError: out of range",
].join("\n");

const readLabels = (collapseLibraries: boolean) =>
  listStackItems({ collapseLibraries, language: "nodejs", stack }).map((item) => {
    if (item.kind === "frame") {
      return item.frame.callee;
    }

    return item.kind === "cause" ? item.title : item.count;
  });

describe("listStackItems", () => {
  it("should list the frames of an error and of each titled cause", () => {
    expect(readLabels(false)).toEqual([
      "pay",
      "next",
      "TypeError: bad total",
      "total",
      "RangeError: out of range",
    ]);
  });

  it("should collapse library frames inside each section", () => {
    expect(readLabels(true)).toEqual([
      "pay",
      1,
      "TypeError: bad total",
      "total",
      "RangeError: out of range",
    ]);
  });

  it("should fold the library frames of a java stack and title its cause", () => {
    expect(
      listStackItems({
        collapseLibraries: true,
        language: "java",
        stack: [
          "java.io.UncheckedIOException: checkout failed",
          "\tat com.shop.Orders.checkout(Orders.java:6)",
          "\tat java.base/java.lang.Thread.run(Thread.java:1447)",
          "Caused by: java.io.IOException: db down",
          "\tat com.shop.Db.query(Db.java:9)",
          "\t... 1 more",
        ].join("\n"),
      }).map((item) => {
        if (item.kind === "frame") {
          return item.frame.callee;
        }

        return item.kind === "cause" ? item.title : item.count;
      }),
    ).toEqual([
      "com.shop.Orders.checkout",
      1,
      "java.io.IOException: db down",
      "com.shop.Db.query",
      1,
    ]);
  });

  it("should give every item its own key", () => {
    const keys = listStackItems({ collapseLibraries: false, language: "nodejs", stack }).map(
      (item) => item.key,
    );

    expect(new Set(keys).size).toBe(keys.length);
  });
});
