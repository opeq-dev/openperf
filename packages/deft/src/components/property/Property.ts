import { PropertyLink } from "./PropertyLink";
import { PropertyRoot } from "./PropertyRoot";
import { PropertySection } from "./PropertySection";

export const Property = {
  Link: PropertyLink,
  Root: PropertyRoot,
  Section: PropertySection,
} as const;
