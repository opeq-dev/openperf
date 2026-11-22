import { msg } from "@lingui/core/macro";
import { describe, expect, it } from "vite-plus/test";

import { createI18n } from "./createI18n";

describe("createI18n", () => {
  it("should translate messages when the locale is Russian", async () => {
    expect((await createI18n("ru"))._(msg`Preferences`)).toBe("Предпочтения");
  });

  it("should fall back to the default catalog when the locale is unknown", async () => {
    expect((await createI18n("xx"))._(msg`Preferences`)).toBe("Preferences");
  });
});
