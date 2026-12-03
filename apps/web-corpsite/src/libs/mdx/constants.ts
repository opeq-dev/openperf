import { Accordion, Accordions } from "fumadocs-ui/components/accordion";
import { Step, Steps } from "fumadocs-ui/components/steps";
import { Tab, Tabs } from "fumadocs-ui/components/tabs";
import defaultMdxComponents from "fumadocs-ui/mdx";

import { DocsCallout } from "@/components/docs-callout";
import { DocsCard } from "@/components/docs-card";
import { EnvVar, EnvVars, EnvVarsMore } from "@/components/docs-env-vars";
import { Fact, Facts } from "@/components/docs-facts";
import { Feature, Features } from "@/components/docs-features";
import { MessagePreview } from "@/components/docs-message-preview";
import { Metric, Metrics } from "@/components/docs-metrics";
import { State, States } from "@/components/docs-states";
import { DocsTypeTable } from "@/components/docs-type-table";
import { Example } from "@/components/example";
import { Screenshot } from "@/components/screenshot";

export const MDX_COMPONENTS = {
  ...defaultMdxComponents,
  Accordion,
  Accordions,
  Callout: DocsCallout,
  Card: DocsCard,
  EnvVar,
  EnvVars,
  EnvVarsMore,
  Example,
  Fact,
  Facts,
  Feature,
  Features,
  MessagePreview,
  Metric,
  Metrics,
  Screenshot,
  State,
  States,
  Step,
  Steps,
  Tab,
  Tabs,
  TypeTable: DocsTypeTable,
};
