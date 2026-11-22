import { Button, Tooltip } from "@openperf/deft";
import { IconPlus } from "@tabler/icons-react";

import { Preview } from "../../src/Preview";

export default function TooltipBasic() {
  return (
    <Preview overlay={true}>
      <Tooltip.Root>
        <Tooltip.Trigger render={<Button.Root aria-label="Add" shape="square" />}>
          <IconPlus />
        </Tooltip.Trigger>
        <Tooltip.Content>Add</Tooltip.Content>
      </Tooltip.Root>
    </Preview>
  );
}
