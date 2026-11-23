import { Input } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

export default function InputBasic() {
  return (
    <Preview stack={true}>
      <Input.Root aria-label="Label" placeholder="Placeholder" />
    </Preview>
  );
}
