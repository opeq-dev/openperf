import { z } from "zod";

import { readJson, sendRequest } from "../../libs/http";
import type { Fetcher } from "../../types";
import { DISCORD_API_ORIGIN } from "./constants";

interface ReadDiscordChannelNameParams {
  botToken: string;
  channelId: string;
  fetch: Fetcher;
  guildId: string;
}

export const readDiscordChannelName = async (params: ReadDiscordChannelNameParams) => {
  const response = await sendRequest({
    fetch: params.fetch,
    provider: "discord",
    url: `${DISCORD_API_ORIGIN}/guilds/${params.guildId}/channels`,
    init: { headers: { authorization: `Bot ${params.botToken}` } },
  }).catch(() => null);

  if (!response?.ok) {
    return null;
  }

  const channels = z
    .array(z.object({ id: z.string(), name: z.string() }))
    .safeParse(readJson(await response.text()));

  const channel = channels.data?.find((item) => item.id === params.channelId);
  return channel?.name ? `#${channel.name}` : null;
};
