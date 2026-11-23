import type { BrowserClient } from "../client";
import type { Session } from "../session";
import { Replay } from "./replay";
import { RrwebRecorder } from "./rrweb-recorder";
import type { ReplayOptions } from "./types";

export interface StartReplayParams {
  client: BrowserClient;
  options: ReplayOptions;
  session: Session;
}

export const startReplay = ({ client, options, session }: StartReplayParams): void => {
  const replay = new Replay({
    getContext: () => client.getReplayContext(),
    recorder: new RrwebRecorder({
      load: async () => (await import("@rrweb/record")).record,
      options,
    }),
    session,
    transport: client.replayTransport,
  });

  client.attachReplay(replay);
  replay.start();
};
