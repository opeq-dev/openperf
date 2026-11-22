import { z } from "zod";

export const bucketsQuery = (fallback: number) =>
  z.coerce.number().int().min(10).max(400).default(fallback);
