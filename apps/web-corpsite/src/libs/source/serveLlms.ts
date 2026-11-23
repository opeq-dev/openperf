import { llms } from "fumadocs-core/source";

import { expandExamples } from "@/libs/examples";

import { source } from "./source";

const docsLlms = llms(source, {
  renderPage: async (page) => {
    return `# ${page.data.title} (${page.url})\n\n${
      page.type === "openapi"
        ? (page.data.description ?? "")
        : await expandExamples(await page.data.getText("processed"))
    }`;
  },
});

export const serveLlms = async (request: Request) => {
  const pathname = new URL(request.url).pathname.replace(/\/+$/u, "");
  return (await docsLlms.serve(pathname)) ?? new Response(null, { status: 404 });
};
