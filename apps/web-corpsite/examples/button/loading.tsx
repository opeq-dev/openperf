import { Button } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

export default function ButtonLoading() {
  return (
    <Preview>
      <Button.Root loading={true}>Loading</Button.Root>
      <Button.Root
        onClick={() =>
          new Promise((resolve) => {
            setTimeout(resolve, 1500);
          })
        }
      >
        Click to load
      </Button.Root>
      <Button.Root disabled={true}>Disabled</Button.Root>
    </Preview>
  );
}
