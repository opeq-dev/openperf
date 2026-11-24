import { describe, expect, it } from "bun:test";

import { buildTestAlertMessage } from "../../libs/testing";
import { formatDiscordMessage } from "./format-discord-message";

describe("formatDiscordMessage", () => {
  it("should never let an alert mention anyone", () => {
    expect(
      formatDiscordMessage(buildTestAlertMessage({ title: "@everyone" })).allowed_mentions.parse,
    ).toEqual([]);
  });
});
