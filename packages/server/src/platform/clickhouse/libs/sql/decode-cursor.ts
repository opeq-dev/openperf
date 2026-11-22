import { z } from "zod";

import { TelemetryError } from "../../telemetry-error";
import type { Cursor } from "./types";

const cursorPayload = z.object({ us: z.string().regex(/^\d{1,16}$/u), id: z.string() });

export const decodeCursor = (cursor: string): Cursor => {
  try {
    const parsed = cursorPayload.parse(
      JSON.parse(Buffer.from(cursor, "base64url").toString("utf8")),
    );

    return { us: BigInt(parsed.us), id: parsed.id };
  } catch {
    throw new TelemetryError("bad_request", "CURSOR_INVALID", "Invalid cursor");
  }
};
