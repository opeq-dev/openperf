import { z } from "zod";

export const httpUrlDto = z.url({ protocol: /^https?$/u });
