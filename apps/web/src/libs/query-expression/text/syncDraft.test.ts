import { describe, expect, it } from "vite-plus/test";

import { syncDraft } from "./syncDraft";

describe("syncDraft", () => {
  it("should keep newer keystrokes when the URL echoes an older commit", () => {
    expect(syncDraft({ draft: "timeout", committed: "time", synced: "" }, "time")).toEqual({
      draft: "timeout",
      committed: "time",
      synced: "time",
    });
  });

  it("should take an external URL change over the draft", () => {
    expect(syncDraft({ draft: "timeout", committed: "time", synced: "time" }, "error")).toEqual({
      draft: "error",
      committed: "error",
      synced: "error",
    });
  });

  it("should leave the state alone when the URL did not change", () => {
    const state = { draft: "a", committed: "", synced: "" };
    expect(syncDraft(state, "")).toBe(state);
  });
});
