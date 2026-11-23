import { EXAMPLE_SOURCES } from "./constants";

export const expandExamples = async (text: string) => {
  const examples = await Promise.all(
    [...text.matchAll(/<Example path="([^"]+)"[^>]*\/>/gu)].map(async ([tag, path = ""]) => {
      return { code: await EXAMPLE_SOURCES[path]?.(), tag };
    }),
  );

  return examples.reduce((result, { code, tag }) => {
    return code ? result.replace(tag, `\`\`\`tsx\n${code.trimEnd()}\n\`\`\``) : result;
  }, text);
};
