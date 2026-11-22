import { BreadcrumbCurrent } from "./BreadcrumbCurrent";
import { BreadcrumbItem } from "./BreadcrumbItem";
import { BreadcrumbRoot } from "./BreadcrumbRoot";
import { BreadcrumbSeparator } from "./BreadcrumbSeparator";
import { BreadcrumbText } from "./BreadcrumbText";

export const Breadcrumb = {
  Root: BreadcrumbRoot,
  Current: BreadcrumbCurrent,
  Item: BreadcrumbItem,
  Separator: BreadcrumbSeparator,
  Text: BreadcrumbText,
} as const;
