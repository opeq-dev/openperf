import type { InferPageType } from "fumadocs-core/source";

import type { source } from "./source";

export const buildSearchIndex = async (page: InferPageType<typeof source>) => {
  const base = {
    title: page.data.title ?? page.url,
    description: page.data.description,
    url: page.url,
    id: page.url,
  };

  if (page.type === "openapi") {
    return { ...base, structuredData: page.data.structuredData };
  }

  const [{ structuredData }, text] = await Promise.all([
    page.data.load(),
    page.data.getText("processed"),
  ]);
  let heading: string | undefined;

  return {
    ...base,
    structuredData: {
      ...structuredData,
      contents: [
        ...structuredData.contents,
        ...text.split("\n").flatMap((line) => {
          heading = /^#{1,6} .*\[#(?<id>[^\]]+)\]$/u.exec(line)?.groups?.id ?? heading;

          return /^\s*<(?:EnvVar|Feature|Metric|State)\s/u.test(line)
            ? [
                {
                  heading,
                  content: Array.from(
                    line.matchAll(/\s(?:name|title|label|summary)="(?<value>[^"]*)"/gu),
                    (match) => match.groups?.value ?? "",
                  ).join(": "),
                },
              ]
            : [];
        }),
      ],
    },
  };
};
