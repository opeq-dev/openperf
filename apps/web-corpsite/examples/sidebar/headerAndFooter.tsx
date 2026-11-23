import { Avatar, Sidebar } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

export default function SidebarHeaderAndFooter() {
  return (
    <Preview tall={true}>
      <Sidebar.Provider>
        <Sidebar.Trigger />
        <Sidebar.Root>
          <Sidebar.Header>
            <Sidebar.Pill>
              <Avatar.Root>A</Avatar.Root>
              Workspace
            </Sidebar.Pill>
          </Sidebar.Header>
          <Sidebar.Content>
            <Sidebar.Item aria-current="page" href="#item-1">
              Item 1
            </Sidebar.Item>
            <Sidebar.Item href="#item-2" trailing={12}>
              Item 2
            </Sidebar.Item>
          </Sidebar.Content>
          <Sidebar.Footer>
            <Sidebar.Item href="#item-3">Item 3</Sidebar.Item>
            <Sidebar.User avatar={<Avatar.Root>A</Avatar.Root>}>Name</Sidebar.User>
          </Sidebar.Footer>
        </Sidebar.Root>
      </Sidebar.Provider>
    </Preview>
  );
}
