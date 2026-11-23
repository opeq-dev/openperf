import { HomeLayout } from "fumadocs-ui/layouts/home";
import type { ReactNode } from "react";

import { getBaseLayoutOptions } from "@/libs/layout";

import { SiteHeader } from "./SiteHeader";

interface SiteLayoutProps {
  children: ReactNode;
}

export const SiteLayout = ({ children }: SiteLayoutProps) => (
  <HomeLayout {...getBaseLayoutOptions()} slots={{ header: SiteHeader }}>
    {children}
  </HomeLayout>
);
