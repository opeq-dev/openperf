import { Sidebar } from "@openperf/deft";
import { IconPlus } from "@tabler/icons-react";

import { Preview } from "@/features/deft/components";

export default function SidebarNested() {
  return (
    <Preview tall={true}>
      <Sidebar.Provider>
        <Sidebar.Trigger />
        <Sidebar.Root>
          <Sidebar.Content>
            <Sidebar.Item href="#item-1" icon={IconPlus}>
              Item 1
            </Sidebar.Item>
            <Sidebar.Item href="#item-2" icon={IconPlus} parent={true}>
              Item 2
            </Sidebar.Item>
            <Sidebar.Item href="#item-2-1" level={1} parent={true}>
              Item 2.1
            </Sidebar.Item>
            <Sidebar.Item aria-current="page" href="#item-2-1-1" level={2}>
              Item 2.1.1
            </Sidebar.Item>
          </Sidebar.Content>
        </Sidebar.Root>
      </Sidebar.Provider>
    </Preview>
  );
}
