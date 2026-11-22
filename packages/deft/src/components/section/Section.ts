import { SectionActions } from "./SectionActions";
import { SectionDescription } from "./SectionDescription";
import { SectionHeader } from "./SectionHeader";
import { SectionMeta } from "./SectionMeta";
import { SectionRoot } from "./SectionRoot";
import { SectionTitle } from "./SectionTitle";

export const Section = {
  Root: SectionRoot,
  Header: SectionHeader,
  Title: SectionTitle,
  Description: SectionDescription,
  Actions: SectionActions,
  Meta: SectionMeta,
} as const;
