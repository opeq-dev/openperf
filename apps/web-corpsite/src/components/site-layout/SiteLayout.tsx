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
    links={[{ text: "Documentation", url: DOCS_ROUTE, active: "nested-url" }]}
  >
    {children}
  </HomeLayout>
);
