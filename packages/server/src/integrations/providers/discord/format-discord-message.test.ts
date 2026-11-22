import { describe, expect, it } from "vite-plus/test";

import { buildTestAlertMessage } from "../../libs/testing";
import { formatDiscordMessage } from "./format-discord-message";

describe("formatDiscordMessage", () => {
  it("should never let an alert mention anyone", () => {
    expect(
      formatDiscordMessage(buildTestAlertMessage({ title: "@everyone" })).allowed_mentions.parse,
    ).toEqual([]);
  });
});
