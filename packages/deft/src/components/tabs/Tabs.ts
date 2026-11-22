import { TabsList } from "./TabsList";
import { TabsPanel } from "./TabsPanel";
import { TabsRoot } from "./TabsRoot";
import { TabsTab } from "./TabsTab";

export const Tabs = {
  List: TabsList,
  Panel: TabsPanel,
  Root: TabsRoot,
  Tab: TabsTab,
} as const;
