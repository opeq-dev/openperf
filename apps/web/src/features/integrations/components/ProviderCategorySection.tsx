import { List, Section } from "@openperf/deft";
import type { ReactNode } from "react";

interface ProviderCategorySectionProps {
  children: ReactNode;
  footer?: ReactNode;
  title: string;
}

export const ProviderCategorySection = ({
  title,
  children,
  footer,
}: ProviderCategorySectionProps) => (
  <Section.Root>
    <Section.Header>
      <Section.Title>{title}</Section.Title>
    </Section.Header>
    <List.Root>{children}</List.Root>
    {footer}
  </Section.Root>
);
