import { describe, expect, it } from "vite-plus/test";

import { TEST_DATABASE_URL } from "../../testing";
import { createDatabase } from "./database";

describe("createDatabase", () => {
  it("should cap statements at the given timeout", async () => {
    const { client } = createDatabase({ url: TEST_DATABASE_URL, statementTimeoutMs: 1234 });

    try {
      const [row]: unknown[] = await client`SHOW statement_timeout`;
      expect(row).toEqual({ statement_timeout: "1234ms" });
    } finally {
      await client.close();
    }
  });
});
