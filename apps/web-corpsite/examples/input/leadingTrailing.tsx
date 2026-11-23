import { Input } from "@openperf/deft";
import { IconPlus } from "@tabler/icons-react";

import { Preview } from "@/features/deft/components";

export default function InputLeadingTrailing() {
  return (
    <Preview stack={true}>
      <Input.Root aria-label="Label" icon={IconPlus} placeholder="Placeholder" />
      <Input.Root
        aria-label="Value"
        defaultValue="12"
        extra={<span className="text-muted">Unit</span>}
      />
    </Preview>
  );
}
