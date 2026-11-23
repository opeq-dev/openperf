import { Toolbar } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

export default function ToolbarBasic() {
  return (
    <Preview>
      <Toolbar.Root aria-label="Actions">
        <Toolbar.Button>Action 1</Toolbar.Button>
        <Toolbar.Button>Action 2</Toolbar.Button>
        <Toolbar.Separator />
        <Toolbar.Button>Action 3</Toolbar.Button>
      </Toolbar.Root>
    </Preview>
  );
}
