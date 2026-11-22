import { z } from "zod";

const entrySchema = z.object({ expiresAt: z.number(), value: z.unknown() });

export const decodeEntry = async (bytes: Uint8Array) => {
  try {
    const json = await Bun.zstdDecompress(bytes);
    const entry = entrySchema.safeParse(JSON.parse(json.toString()));

    return entry.success ? { ...entry.data, size: json.byteLength } : undefined;
  } catch {
    return undefined;
  }
};
