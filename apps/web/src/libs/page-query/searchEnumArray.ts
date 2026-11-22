import { z } from "zod";

export const searchEnumArray = <const T extends readonly string[]>(options: T) =>
  z
    .array(z.string())
    .transform((value) =>
      value
        .map((item) => item.trim())
        .filter((item): item is T[number] => (options as readonly string[]).includes(item)),
    )
    .optional()
    .catch(undefined);
