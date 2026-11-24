import { describe, expect, it } from "bun:test";

import { readHost } from "./read-host";

describe("readHost", () => {
  it.each(["not a url", "mailto:ops@shop.test"])("should find no host in %p", (url) => {
    expect(readHost(url)).toBeNull();
  });
});
