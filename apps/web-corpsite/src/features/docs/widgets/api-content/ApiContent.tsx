import { DocsBody, DocsPage } from "fumadocs-ui/layouts/docs/page";
import type { ComponentProps } from "react";

import { OpenApiPage } from "@/components/openapi-page";
import { PageHeader } from "@/components/page-header";

interface ApiContentProps {
  page: ComponentProps<typeof OpenApiPage>;
  section?: string;
  title?: string;
}

export const ApiContent = ({ page, section, title }: ApiContentProps) => (
  <DocsPage breadcrumb={{ enabled: false }} footer={{ enabled: false }} full={true}>
    <PageHeader section={section} title={title} />
    <DocsBody>
      <OpenApiPage {...page} />
    </DocsBody>
  </DocsPage>
);
