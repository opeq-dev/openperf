import { z } from "zod";

const sourceMapDocumentSchema = z.union([
  z.object({
    version: z.literal(3),
    mappings: z.string(),
    sources: z.array(z.string().nullable()),
  }),
  z.object({ version: z.literal(3), sections: z.array(z.object({ map: z.unknown() })) }),
]);

const parseJson = (content: string): unknown => {
  try {
    return JSON.parse(content);
  } catch {
    return undefined;
  }
};

export const isSourceMapDocument = (content: string) =>
  sourceMapDocumentSchema.safeParse(parseJson(content)).success;
