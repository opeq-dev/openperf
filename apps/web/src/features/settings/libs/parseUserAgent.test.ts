import { describe, expect, it } from "vite-plus/test";

import { parseUserAgent } from "./parseUserAgent";

describe("parseUserAgent", () => {
  it.each([
    {
      agent:
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/129.0.0.0 Safari/537.36",
      expected: { browser: "Chrome", system: "macOS" },
    },
    {
      agent:
        "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1",
      expected: { browser: "Safari", system: "iOS" },
    },
    {
      agent:
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/129.0.0.0 Safari/537.36 Edg/129.0.0.0",
      expected: { browser: "Edge", system: "Windows" },
    },
    {
      agent: "Mozilla/5.0 (X11; Linux x86_64; rv:131.0) Gecko/20100101 Firefox/131.0",
      expected: { browser: "Firefox", system: "Linux" },
    },
    { agent: null, expected: { browser: undefined, system: undefined } },
    { agent: "curl/8.7.1", expected: { browser: undefined, system: undefined } },
  ])("should read $expected.browser on $expected.system", ({ agent, expected }) => {
    expect(parseUserAgent(agent)).toEqual(expected);
  });
});
