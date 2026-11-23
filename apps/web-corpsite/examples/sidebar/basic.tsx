import { Sidebar } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

export default function SidebarBasic() {
  return (
    <Preview tall={true}>
      <Sidebar.Provider>
        <Sidebar.Trigger />
        <Sidebar.Root>
          <Sidebar.Content>
            <Sidebar.Section>
              <Sidebar.Caption>Section</Sidebar.Caption>
              <Sidebar.Item href="#item-1">Item 1</Sidebar.Item>
              <Sidebar.Item href="#item-2">Item 2</Sidebar.Item>
              <Sidebar.Item href="#item-3">Item 3</Sidebar.Item>
            </Sidebar.Section>
          </Sidebar.Content>
        </Sidebar.Root>
      </Sidebar.Provider>
    </Preview>
  );
}
