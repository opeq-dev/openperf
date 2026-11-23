import { Button, Panel } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

export default function PanelBasic() {
  return (
    <Preview stack={true}>
      <Panel.Root>
        Description
        <Button.Root>Action</Button.Root>
      </Panel.Root>
    </Preview>
  );
}
