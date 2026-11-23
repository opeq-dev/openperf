import { z } from "zod";

export const replaySessionIdSchema = z.string().regex(/^[0-9a-f]{32}$/u);
