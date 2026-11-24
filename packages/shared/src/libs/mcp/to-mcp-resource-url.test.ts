import { describe, expect, it } from "bun:test";

import { toMcpResourceUrl } from "./to-mcp-resource-url";

describe("toMcpResourceUrl", () => {
  it("should point at the mcp endpoint of the origin", () => {
    expect(toMcpResourceUrl("https://mcp.openperf.dev/")).toBe("https://mcp.openperf.dev/mcp");
  });
});
