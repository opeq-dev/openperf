import { describe, expect, it } from "vite-plus/test";

import { buildAttributeMap } from "./build-attribute-map";

describe("buildAttributeMap", () => {
  it("should keep values as text and drop empty ones", () => {
    expect(
      buildAttributeMap({
        route: "/orders",
        "retry.count": 3,
        tags: ["a", "b"],
        empty: "",
        "": "x",
      }),
    ).toEqual({ route: "/orders", "retry.count": "3", tags: '["a","b"]' });
  });

  it("should cut a value at 32768 characters", () => {
    expect(buildAttributeMap({ body: "x".repeat(40_000) })["body"]).toHaveLength(32_768);
  });

  it("should drop an attribute whose key is longer than 256 characters", () => {
    expect(buildAttributeMap({ ["k".repeat(257)]: "dropped", ["k".repeat(256)]: "kept" })).toEqual({
      ["k".repeat(256)]: "kept",
    });
  });

  it("should keep the first 128 attributes that have a value", () => {
    const map = buildAttributeMap(
      Object.fromEntries<unknown>([
        ["empty", ""],
        ...Array.from({ length: 200 }, (_, index): [string, number] => [`key.${index}`, index]),
      ]),
    );

    expect(Object.keys(map)).toHaveLength(128);
    expect(map).toMatchObject({ "key.0": "0", "key.127": "127" });
  });
});
