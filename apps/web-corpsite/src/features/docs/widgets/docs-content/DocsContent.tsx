import { DocsBody, DocsPage } from "fumadocs-ui/layouts/docs/page";
import { use } from "react";

import { PageHeader } from "@/components/page-header";
import { docs } from "@/libs/collections";
import { MDX_COMPONENTS } from "@/libs/mdx";

interface DocsContentProps {
  path: string;
  section?: string;
}

export const DocsContent = ({ path, section }: DocsContentProps) => {
  const page = docs.getPage(path);

  if (!page) {
    throw new Error(`Unknown page: ${path}`);
  }

  const { toc } = use(page.load());

  return (
    <DocsPage
      breadcrumb={{ enabled: false }}
      className={page.full ? undefined : "max-w-3xl"}
      footer={{ enabled: false }}
      full={page.full}
      toc={toc}
    >
      <PageHeader
        description={page.description}
        links={page.links}
        section={section}
        title={page.title}
      />
      <DocsBody>
        <page.body components={MDX_COMPONENTS} />
      </DocsBody>
    </DocsPage>
  );
};
