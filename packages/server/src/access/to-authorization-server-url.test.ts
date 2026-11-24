import { describe, expect, it } from "bun:test";

import { toAuthorizationServerUrl } from "./to-authorization-server-url";

describe("toAuthorizationServerUrl", () => {
  it.each(["https://api.openperf.test", "https://api.openperf.test/v1/"])(
    "should point at the auth path at the root of %s",
    (origin) => {
      expect(toAuthorizationServerUrl(origin)).toBe("https://api.openperf.test/api/auth");
    },
  );
});
