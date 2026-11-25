import { describe, expect, it } from "bun:test";

import { filterUrlAttributes } from "./filter-url-attributes";

const createAttributes = (): Record<string, unknown> => ({
  "url.full": "https://user:p@ss@files.test/report.pdf?Token=abc&page=2#token=abc",
  "http.url": "https://user@api.test/v1?api_key=abc&q=caf%C3%A9+au+lait",
  "http.target": "/oauth/callback?code=abc&state=1&token=a=b&token",
  "url.query": "access_token=abc&invite=42",
  "url.path": "/npm/pkg@1.2.3/token=abc",
  "http.response.status_code": 200,
});

interface FilterParams {
  attributes?: Record<string, unknown>;
  filteredQueryParams: null | readonly string[];
}

const filter = ({ attributes = createAttributes(), filteredQueryParams }: FilterParams) => {
  filterUrlAttributes({ attributes, filteredQueryParams });
  return attributes;
};

describe("filterUrlAttributes", () => {
  it("should replace credentials and the values of recommended parameters in every URL attribute", () => {
    expect(filter({ filteredQueryParams: null })).toEqual({
      "url.full": "https://FILTERED:FILTERED@files.test/report.pdf?Token=FILTERED&page=2#token=abc",
      "http.url": "https://FILTERED@api.test/v1?api_key=FILTERED&q=caf%C3%A9+au+lait",
      "http.target": "/oauth/callback?code=FILTERED&state=1&token=FILTERED&token",
      "url.query": "access_token=FILTERED&invite=42",
      "url.path": "/npm/pkg@1.2.3/token=abc",
      "http.response.status_code": 200,
    });
  });

  it("should replace credentials and only the values of the parameters a project lists", () => {
    expect(filter({ filteredQueryParams: ["invite"] })).toMatchObject({
      "url.full": "https://FILTERED:FILTERED@files.test/report.pdf?Token=abc&page=2#token=abc",
      "http.target": "/oauth/callback?code=abc&state=1&token=a=b&token",
      "url.query": "access_token=abc&invite=FILTERED",
    });
  });

  it.each([
    "https://cdn.test/npm/pkg@1.2.3/index.js",
    "https://shop.test:8443/orders/42",
    "mailto:user@shop.test",
    "/orders/42",
  ])("should keep %s as written", (url) => {
    expect(filter({ attributes: { "url.full": url }, filteredQueryParams: null })).toEqual({
      "url.full": url,
    });
  });
});
