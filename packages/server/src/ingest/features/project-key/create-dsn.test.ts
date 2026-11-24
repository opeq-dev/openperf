import { describe, expect, it } from "bun:test";

import { createDsn } from "./create-dsn";

describe("createDsn", () => {
  it("should create a distinct lowercase key with the DSN prefix each time", () => {
    const [first, second] = [createDsn(), createDsn()];

    expect(first).toMatch(/^opf_[0-9a-z]{26}$/u);
    expect(first).not.toBe(second);
  });
});
