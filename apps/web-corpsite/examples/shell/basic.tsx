import { Shell, Sidebar } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

export default function ShellBasic() {
  return (
    <Preview block={true}>
      <Shell.Root className="min-h-124">
        <Sidebar.Root className="h-124">
          <Sidebar.Content>
            <Sidebar.Item href="#item-1">Item 1</Sidebar.Item>
            <Sidebar.Item href="#item-2">Item 2</Sidebar.Item>
            <Sidebar.Item href="#item-3">Item 3</Sidebar.Item>
          </Sidebar.Content>
        </Sidebar.Root>
        <Shell.Main>
          <Shell.Bar />
          <p className="px-gutter py-5">Content</p>
        </Shell.Main>
      </Shell.Root>
    </Preview>
  );
}
