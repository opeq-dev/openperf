import { HomeLayout } from "fumadocs-ui/layouts/home";
import type { ReactNode } from "react";

import { DOCS_ROUTE } from "@/constants";
import { getBaseLayoutOptions } from "@/libs/layout";

interface SiteLayoutProps {
  children: ReactNode;
}

export const SiteLayout = ({ children }: SiteLayoutProps) => (
  <HomeLayout
    {...getBaseLayoutOptions()}
    links={[
      { text: "Docs", url: DOCS_ROUTE, active: "nested-url" },
      { text: "SDK", url: `${DOCS_ROUTE}/sdk`, active: "nested-url" },
      { text: "Self-hosting", url: `${DOCS_ROUTE}/self-hosting`, active: "nested-url" },
      { text: "API", url: `${DOCS_ROUTE}/api`, active: "nested-url" },
      { text: "Deft UI", url: `${DOCS_ROUTE}/deft`, active: "nested-url" },
    ]}
  >
    {children}
  </HomeLayout>
);
