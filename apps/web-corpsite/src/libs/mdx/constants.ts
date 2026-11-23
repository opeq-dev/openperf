import { Accordion, Accordions } from "fumadocs-ui/components/accordion";
import { Step, Steps } from "fumadocs-ui/components/steps";
import { Tab, Tabs } from "fumadocs-ui/components/tabs";
import defaultMdxComponents from "fumadocs-ui/mdx";

import { DocsCallout } from "@/components/docs-callout";
import { DocsCard } from "@/components/docs-card";
import { DocsTypeTable } from "@/components/docs-type-table";
import { Example } from "@/components/example";
import { Screenshot } from "@/components/screenshot";

export const MDX_COMPONENTS = {
  ...defaultMdxComponents,
  Accordion,
  Accordions,
  Callout: DocsCallout,
  Card: DocsCard,
  Example,
  Screenshot,
  Step,
  Steps,
  Tab,
  Tabs,
  TypeTable: DocsTypeTable,
};
