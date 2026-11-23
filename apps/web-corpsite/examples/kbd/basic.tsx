import { Kbd } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

export default function KbdBasic() {
  return (
    <Preview>
      <Kbd.Root>⌘</Kbd.Root>
      <Kbd.Root>K</Kbd.Root>
    </Preview>
  );
}
