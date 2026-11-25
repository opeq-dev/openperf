import { join } from "node:path";

import { z } from "zod";

import { CURSOR_FILE } from "./constants";
import type { Cursor } from "./types";

const positionSchema = z.object({ segment: z.number(), offset: z.number() });

const cursorSchema = positionSchema.extend({
  dropped: z.number(),
  pausedSince: z.number().optional(),
  pending: positionSchema.optional(),
  skip: positionSchema.optional(),
  written: z.number(),
  writtenBytes: z.number(),
});

export const readCursor = async (directory: string): Promise<Cursor> => {
  const file = Bun.file(join(directory, CURSOR_FILE));

  return (await file.exists())
    ? cursorSchema.parse(await file.json())
    : { segment: 0, offset: 0, dropped: 0, written: 0, writtenBytes: 0 };
};
