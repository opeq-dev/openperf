import { describe, expect, it, vi } from "vite-plus/test";

import { createFetchMock } from "../../libs/testing";
import type { Fetcher } from "../../types";
import { readDiscordChannelName } from "./read-discord-channel-name";

const read = (fetch: Fetcher) =>
  readDiscordChannelName({ botToken: "bot-token", guildId: "G1", channelId: "C1", fetch });

describe("readDiscordChannelName", () => {
  it("should name the channel with a hash", async () => {
    await expect(
      read(
        createFetchMock(
          Response.json([
            { id: "C0", name: "general" },
            { id: "C1", name: "alerts" },
          ]),
        ),
      ),
    ).resolves.toBe("#alerts");
  });

  it.each([
    { reason: "the guild does not list it", fetch: () => Response.json([{ id: "C0", name: "x" }]) },
    { reason: "the body is not json", fetch: () => new Response("<html>oops</html>") },
    { reason: "Discord refuses", fetch: () => Response.json({}, { status: 403 }) },
  ])("should return null when $reason", async ({ fetch }) => {
    await expect(read(createFetchMock(fetch()))).resolves.toBeNull();
  });

  it("should return null when Discord is unreachable", async () => {
    await expect(
      read(vi.fn<Fetcher>(() => Promise.reject(new Error("socket hang up")))),
    ).resolves.toBeNull();
  });
});
