import { z } from "zod";

export const searchString = z.string().min(1).optional().catch(undefined);
