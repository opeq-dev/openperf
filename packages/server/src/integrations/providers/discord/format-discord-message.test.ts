import { describe, expect, it } from "bun:test";

import { buildTestAlertMessage } from "../../libs/testing";
import { formatDiscordMessage } from "./format-discord-message";

describe("formatDiscordMessage", () => {
  it("should never let an alert mention anyone", () => {
    expect(
      formatDiscordMessage(buildTestAlertMessage({ title: "@everyone" })).allowed_mentions.parse,
    ).toEqual([]);
  });

  it("should show every field inline with a dash for an empty value", () => {
    expect(
      formatDiscordMessage(
        buildTestAlertMessage({
          fields: [
            { label: "Environment", value: "production" },
            { label: "Release", value: "" },
          ],
        }),
      ).embeds[0]?.fields,
    ).toEqual([
      { name: "Environment", value: "production", inline: true },
      { name: "Release", value: "—", inline: true },
    ]);
  });
});
