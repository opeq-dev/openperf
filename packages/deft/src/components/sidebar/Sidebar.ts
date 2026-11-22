import { SidebarCaption } from "./SidebarCaption";
import { SidebarContent } from "./SidebarContent";
import { SidebarFooter } from "./SidebarFooter";
import { SidebarHeader } from "./SidebarHeader";
import { SidebarItem } from "./SidebarItem";
import { SidebarPill } from "./SidebarPill";
import { SidebarProvider } from "./SidebarProvider";
import { SidebarRoot } from "./SidebarRoot";
import { SidebarSection } from "./SidebarSection";
import { SidebarTrigger } from "./SidebarTrigger";
import { SidebarUser } from "./SidebarUser";

export const Sidebar = {
  Caption: SidebarCaption,
  Content: SidebarContent,
  Footer: SidebarFooter,
  Header: SidebarHeader,
  Item: SidebarItem,
  Pill: SidebarPill,
  Provider: SidebarProvider,
  Root: SidebarRoot,
  Section: SidebarSection,
  Trigger: SidebarTrigger,
  User: SidebarUser,
} as const;
