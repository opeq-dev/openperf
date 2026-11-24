import { gunzipSync } from "fflate";

import type { FakeRequest, ReplaySegment } from "./types";

export const readReplaySegment = async (
  request: FakeRequest | undefined,
): Promise<ReplaySegment> => {
  const bytes = new Uint8Array(await new Response(request?.body).arrayBuffer());
  const headerEnd = bytes.indexOf(10);

  const events: unknown = JSON.parse(
    new TextDecoder().decode(gunzipSync(bytes.slice(headerEnd + 1))),
  );
  const header: unknown = JSON.parse(new TextDecoder().decode(bytes.slice(0, headerEnd)));

  return { events, header };
};
