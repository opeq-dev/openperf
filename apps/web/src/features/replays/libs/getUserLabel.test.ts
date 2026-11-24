import { describe, expect, it } from "bun:test";

import { getUserLabel } from "./getUserLabel";

const user = { id: "u1", name: "", email: "", avatar: "", url: "" };

describe("getUserLabel", () => {
  it.each([
    { name: "Ada", email: "ada@shop.test", expected: "Ada" },
    { name: "", email: "ada@shop.test", expected: "ada@shop.test" },
    { name: "", email: "", expected: "u1" },
  ])("should label the user as $expected", ({ expected, ...fields }) => {
    expect(getUserLabel({ ...user, ...fields })).toBe(expected);
  });
});
