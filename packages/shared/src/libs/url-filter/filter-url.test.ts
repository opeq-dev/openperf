import { describe, expect, it } from "bun:test";

import { filterUrl } from "./filter-url";

describe("filterUrl", () => {
  it.each([
    {
      name: "filter credential params and keep the rest",
      url: "https://app.test/callback?code=abc&state=xyz",
      expected: "https://app.test/callback?code=FILTERED&state=xyz",
    },
    {
      name: "keep params without a value",
      url: "https://app.test/?token&page=2",
      expected: "https://app.test/?token&page=2",
    },
    {
      name: "keep the fragment as it is",
      url: "https://app.test/#/route?token=abc",
      expected: "https://app.test/#/route?token=abc",
    },
    {
      name: "filter the query before the fragment",
      url: "https://app.test/?token=abc#token=abc",
      expected: "https://app.test/?token=FILTERED#token=abc",
    },
    {
      name: "filter the user name and password",
      url: "https://user:secret@app.test/path?page=2",
      expected: "https://FILTERED:FILTERED@app.test/path?page=2",
    },
    {
      name: "filter a user name without a password",
      url: "https://token@app.test",
      expected: "https://FILTERED@app.test",
    },
    {
      name: "keep an at sign in the path",
      url: "https://app.test/users/@ada",
      expected: "https://app.test/users/@ada",
    },
    {
      name: "keep a relative path",
      url: "/users/@ada?token=abc",
      expected: "/users/@ada?token=FILTERED",
    },
  ])("should $name", ({ url, expected }) => {
    expect(filterUrl({ filteredQueryParams: null, url })).toBe(expected);
  });

  it("should filter only the params the project lists", () => {
    expect(
      filterUrl({ filteredQueryParams: ["invite"], url: "https://app.test/?invite=abc&code=abc" }),
    ).toBe("https://app.test/?invite=FILTERED&code=abc");
  });
});
