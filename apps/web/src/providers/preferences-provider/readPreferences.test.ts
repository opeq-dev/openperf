import { describe, expect, it } from "bun:test";

import { preferencesSchema } from "@/libs/preferences";
import { runInRequest } from "@/testing";

import { readPreferences } from "./readPreferences";

const defaults = preferencesSchema.parse({});

describe("readPreferences", () => {
  it("should read the preferences saved in the cookie", async () => {
    const cookie = `preferences=${encodeURIComponent(JSON.stringify({ use24Hour: false, timeZone: "utc" }))}`;
    await expect(
      runInRequest({ headers: { cookie }, callback: () => readPreferences() }),
    ).resolves.toEqual({ ...defaults, use24Hour: false, timeZone: "utc" });
  });

  it.each<{ headers: Record<string, string>; name: string }>([
    { name: "without a cookie", headers: {} },
    { name: "when the cookie is not json", headers: { cookie: "preferences=%7Bbroken" } },
  ])("should use the defaults $name", async ({ headers }) => {
    await expect(runInRequest({ headers, callback: () => readPreferences() })).resolves.toEqual(
      defaults,
    );
  });
});
