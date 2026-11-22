import { z } from "zod";

export const errorGroupIdSchema = z.string().min(1).max(64);
