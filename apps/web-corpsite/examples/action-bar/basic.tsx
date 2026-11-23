import { ActionBar, Button } from "@openperf/deft";
import { useState } from "react";

import { Preview } from "@/features/deft/components";

export default function ActionBarBasic() {
  const [count, setCount] = useState(2);

  return (
    <Preview>
      <Button.Root
        onClick={() => {
          setCount(count + 1);
        }}
      >
        Select one more
      </Button.Root>
      <ActionBar
        count={count}
        onClear={() => {
          setCount(0);
        }}
      >
        <Button.Root shape="pill" size="sm" variant="primary">
          Action
        </Button.Root>
      </ActionBar>
    </Preview>
  );
}
