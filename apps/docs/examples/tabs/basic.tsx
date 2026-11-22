import { Tabs } from "@openperf/deft";

import { Preview } from "../../src/Preview";

export default function TabsBasic() {
  return (
    <Preview block={true}>
      <Tabs.Root defaultValue="tab-1">
        <Tabs.List aria-label="Tabs">
          <Tabs.Tab value="tab-1">Tab 1</Tabs.Tab>
          <Tabs.Tab value="tab-2">Tab 2</Tabs.Tab>
          <Tabs.Tab value="tab-3">Tab 3</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel value="tab-1">Panel 1</Tabs.Panel>
        <Tabs.Panel value="tab-2">Panel 2</Tabs.Panel>
        <Tabs.Panel value="tab-3">Panel 3</Tabs.Panel>
      </Tabs.Root>
    </Preview>
  );
}
