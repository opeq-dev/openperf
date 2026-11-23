import { Input } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

export default function InputVariants() {
  return (
    <Preview stack={true}>
      <Input.Root aria-label="Default" placeholder="Default" />
      <Input.Root aria-label="Field" placeholder="Field" variant="field" />
    </Preview>
  );
}
